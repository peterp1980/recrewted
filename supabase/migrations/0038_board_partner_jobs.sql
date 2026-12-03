-- Partner jobs on white-label boards and the job board of the Bundesagentur für Arbeit (BA) as a partner source.
-- Shown as clearly marked external listings with a link to the source; nothing is stored.
alter table public.job_boards
  add column partner_sources text[] not null default '{}' check (partner_sources <@ array['adzuna', 'jooble', 'ba']::text[]),
  -- Search words for Adzuna/Jooble when the visitor searched nothing, e.g. "Hotel Gastronomie".
  add column partner_keywords text check (partner_keywords is null or char_length(partner_keywords) <= 120),
  -- BA occupational fields, separated by ";", e.g. "Hotellerie;Gastronomie;Speisenzubereitung".
  add column partner_ba_fields text check (partner_ba_fields is null or char_length(partner_ba_fields) <= 200);

-- BA listings stay off until the BA agreed to their use.
insert into public.feature_switches (key, enabled) values ('external_jobs_ba', false) on conflict (key) do nothing;
