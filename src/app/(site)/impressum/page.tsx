import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { redirect } from "next/navigation";
import { currentBoard } from "@/lib/boards/load";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum – recrewted", robots: { index: false } };

/**
 * On a white-label board with a verified own domain and an imprint, the board's operator is named;
 * the platform is mentioned as technical operator. Everywhere else: projx's imprint.
 */
export default async function ImprintPage() {
  const board = await currentBoard();
  if (board && board.verified && !board.preview && (board.imprint || board.imprintUrl)) {
    if (!board.imprint && board.imprintUrl) redirect(board.imprintUrl);
    return (
      <main className="overflow-x-clip">
        <PageHero eyebrow={board.name} title="Impressum" />
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-14 leading-relaxed">
          <section className="whitespace-pre-line">{board.imprint}</section>
          {board.imprintUrl && <p>Ausführliche Angaben: <a href={board.imprintUrl} rel="noopener" className="underline">{board.imprintUrl.replace(/^https:\/\//, "")}</a></p>}
          <section className="rounded-2xl bg-white p-5 text-sm text-ink/80 ring-1 ring-neutral-200">
            <h2 className="font-semibold text-ink">Technischer Betrieb</h2>
            <p className="mt-1">Jobbörse und Bewerbungsabwicklung werden technisch betrieben von recrewted, einem Angebot der projx GmbH, Landsberger Str. 72, 80339 München (<a href={`${siteUrl()}/impressum`} className="underline">Impressum der projx GmbH</a>).</p>
          </section>
        </div>
      </main>
    );
  }
  return <ProjxImprint />;
}

/** Imprint (§ 5 DDG, § 18 MStV). Data as on projx.de/impressum (09.12.2026). */
function ProjxImprint() {
  return (
    <main className="overflow-x-clip">
      <PageHero eyebrow="Rechtliches" title="Impressum" />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-14 leading-relaxed [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold">
        <section>
          <h2>Angaben gemäß § 5 DDG</h2>
          <p>projx GmbH<br />Landsberger Str. 72<br />80339 München<br />Deutschland</p>
          <p className="mt-3">recrewted ist ein Angebot der projx GmbH.</p>
        </section>
        <section>
          <h2>Vertreten durch</h2>
          <p>Geschäftsführer: Peter Petridis</p>
        </section>
        <section>
          <h2>Kontakt</h2>
          <p>Telefon: <a href="tel:+4989248896020" className="underline">+49 89 24 88 96 020</a><br />E-Mail: <a href="mailto:info@projx.de" className="underline">info@projx.de</a><br />Kontaktformular: <Link href="/kontakt" className="underline">recrewted.de/kontakt</Link></p>
        </section>
        <section>
          <h2>Registereintrag</h2>
          <p>Registergericht: Amtsgericht München<br />Registernummer: HRB 207001</p>
        </section>
        <section>
          <h2>Umsatzsteuer-ID</h2>
          <p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: DE 291030421</p>
        </section>
        <section>
          <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
          <p>Peter Petridis, Anschrift wie oben</p>
        </section>
        <section>
          <h2>Datenschutzbeauftragter</h2>
          <p>heyData GmbH, Schützenstraße 5, 10117 Berlin, <a href="mailto:datenschutz@heydata.eu" className="underline">datenschutz@heydata.eu</a>. Mehr dazu in der <Link href="/datenschutz" className="underline">Datenschutzerklärung</Link>.</p>
        </section>
        <section>
          <h2>Verbraucherstreitbeilegung</h2>
          <p>Wir sind zur Teilnahme an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle weder verpflichtet noch bereit.</p>
        </section>
        <section>
          <h2>Haftung für Inhalte und Links</h2>
          <p>Wir erstellen die Inhalte dieser Seiten mit Sorgfalt. Stellenanzeigen beruhen auf den Angaben der suchenden Unternehmen. Stellen von Partnern (z. B. aus der Jobbörse der Bundesagentur für Arbeit) sind als solche gekennzeichnet; für sie und für Inhalte externer Seiten, auf die wir verlinken, sind deren Anbieter verantwortlich. Bei Bekanntwerden von Rechtsverstößen entfernen wir solche Inhalte und Links umgehend.</p>
        </section>
        <section>
          <h2>Urheberrecht und Bildnachweise</h2>
          <p>Texte und Gestaltung dieser Seiten sind urheberrechtlich geschützt. Logos und Fotos von Kunden verwenden wir mit deren Freigabe. Geodaten für die Umkreissuche: GeoNames (CC BY 4.0).</p>
        </section>
      </div>
    </main>
  );
}
