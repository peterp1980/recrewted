// White-label job boards (0035).
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asUser, createTestDatabase, errorOf } from "./db";

const ADMIN = "00000000-0000-0000-0000-0000000000a1";
const RECRUITER = "00000000-0000-0000-0000-0000000000b1";
const CUSTOMER = "00000000-0000-0000-0000-0000000000c1";
let db: Client;

beforeAll(async () => {
  db = new Client({ connectionString: await createTestDatabase("recrewted_boards_test") });
  await db.connect();
  await db.query("insert into auth.users (id) values ($1), ($2), ($3)", [ADMIN, RECRUITER, CUSTOMER]);
  await db.query("update profiles set role = 'admin' where id = $1", [ADMIN]);
  await db.query("update profiles set role = 'recruiter' where id = $1", [RECRUITER]);
});
afterAll(async () => db?.end());

describe("job boards", () => {
  it("admins create boards with valid domain, colour and slug", async () => {
    await asUser(db, ADMIN, async (c) => {
      await c.query("insert into job_boards (slug, name) values ('test-admin', 'Test')");
      expect(await errorOf(c, () => c.query("insert into job_boards (slug, name, domain) values ('x', 'X', 'jobs.recrewted.de')"))).toMatch(/check constraint/);
      expect(await errorOf(c, () => c.query("insert into job_boards (slug, name) values ('Lux Jobs', 'X')"))).toMatch(/check constraint/);
    });
    // asUser rolls back; the board for the next tests is created directly.
    await db.query("insert into job_boards (slug, name, domain, brand_color, categories) values ('luxjobs', 'LuxJobs', 'hotel.luxjobs.de', '#A81010', '{hospitality}')");
  });

  it("resolves the host for the middleware, only while enabled", async () => {
    await db.query("set role anon");
    expect((await db.query("select board_for_host('HOTEL.luxjobs.de') as s")).rows[0].s).toBe("luxjobs");
    await db.query("reset role");
    await db.query("update job_boards set enabled = false where slug = 'luxjobs'");
    await db.query("set role anon");
    expect((await db.query("select board_for_host('hotel.luxjobs.de') as s")).rows[0].s).toBeNull();
    await db.query("reset role");
    await db.query("update job_boards set enabled = true where slug = 'luxjobs'");
  });

  it("forgets the domain check when the domain changes", async () => {
    await db.query("update job_boards set domain_verified_at = now() where slug = 'luxjobs'");
    await db.query("update job_boards set name = 'LuxJobs Hotel' where slug = 'luxjobs'");
    expect((await db.query("select domain_verified_at from job_boards where slug = 'luxjobs'")).rows[0].domain_verified_at).not.toBeNull();
    await db.query("update job_boards set domain = 'jobs.luxjobs.de' where slug = 'luxjobs'");
    expect((await db.query("select domain_verified_at from job_boards where slug = 'luxjobs'")).rows[0].domain_verified_at).toBeNull();
  });

  it("accepts a logo path or https link, nothing else (0037)", async () => {
    await db.query("update job_boards set logo_url = '/boards/luxjobs/logo.png' where slug = 'luxjobs'");
    await db.query("update job_boards set logo_url = 'https://cdn.luxjobs.de/logo.png' where slug = 'luxjobs'");
    await db.query("begin");
    try {
      expect(await errorOf(db, () => db.query("update job_boards set logo_url = 'javascript:alert(1)' where slug = 'luxjobs'"))).toMatch(/check constraint/);
    } finally {
      await db.query("rollback");
    }
  });

  it("keeps partner sources to the known ones and BA off by default (0038)", async () => {
    await db.query("update job_boards set partner_sources = '{adzuna,ba}', partner_ba_fields = 'Hotellerie;Gastronomie' where slug = 'luxjobs'");
    await db.query("begin");
    try {
      expect(await errorOf(db, () => db.query("update job_boards set partner_sources = '{indeed}' where slug = 'luxjobs'"))).toMatch(/check constraint/);
    } finally {
      await db.query("rollback");
    }
    expect((await db.query("select enabled from feature_switches where key = 'external_jobs_ba'")).rows[0].enabled).toBe(false);
  });

  it("recruiters read, customers see nothing", async () => {
    await asUser(db, RECRUITER, async (c) => {
      expect((await c.query("select count(*)::int as n from job_boards")).rows[0].n).toBe(1);
      expect((await c.query("update job_boards set name = 'X'")).rowCount).toBe(0);
    });
    await asUser(db, CUSTOMER, async (c) => {
      expect((await c.query("select count(*)::int as n from job_boards")).rows[0].n).toBe(0);
    });
  });
});
