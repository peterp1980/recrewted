-- White-label job boards ("Jobbörsen-Marken"), e.g. a LuxJobs subdomain for hotel and restaurant jobs.
-- Same platform behind it (vacancies, applications, shortlist, portal); own domain, name, colour, texts, imprint.
-- A board shows the active vacancies of its job categories plus, optionally, all vacancies of chosen customers.

create table public.job_boards (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$'),
  name text not null check (char_length(name) between 2 and 80),
  domain text unique
    check (domain is null or (domain ~ '^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'
           and domain !~ '(^|\.)recrewted\.de$' and domain !~ '\.vercel\.app$')),
  enabled boolean not null default true,
  brand_color text check (brand_color is null or brand_color ~ '^#[0-9a-fA-F]{6}$'),
  logo_url text check (logo_url is null or logo_url ~ '^(https://|/)[^\s]{1,400}$'),
  headline text check (headline is null or char_length(headline) <= 150),
  intro text check (intro is null or char_length(intro) <= 600),
  categories text[] not null default '{}',
  organization_ids uuid[] not null default '{}',
  imprint text check (imprint is null or char_length(imprint) between 30 and 5000),
  imprint_url text check (imprint_url is null or (imprint_url ~ '^https://[^\s]+$' and char_length(imprint_url) <= 300)),
  domain_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.job_boards enable row level security;
create policy staff_read on public.job_boards for select to authenticated using (private.is_staff());
create policy admin_write on public.job_boards for all to authenticated using (private.is_admin()) with check (private.is_admin());

create or replace function private.reset_board_verification() returns trigger
language plpgsql as $$
begin
  if new.domain is distinct from old.domain then
    new.domain_verified_at := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger reset_board_verification before update on public.job_boards
  for each row execute function private.reset_board_verification();

-- The middleware runs before any login: this reveals only the short name of an enabled board for a host.
create or replace function public.board_for_host(host text) returns text
language sql stable security definer set search_path = public as $$
  select slug from public.job_boards where domain = lower(host) and enabled limit 1;
$$;
revoke execute on function public.board_for_host(text) from public;
grant execute on function public.board_for_host(text) to anon, authenticated, service_role;
