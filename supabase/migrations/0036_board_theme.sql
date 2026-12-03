-- Corporate identity of a white-label board beyond colour and logo: fonts, corners, dark surfaces,
-- header style and a logo for dark backgrounds. Validated by the app (lib/boards/theme.ts).
alter table public.job_boards
  add column theme jsonb not null default '{}'::jsonb check (jsonb_typeof(theme) = 'object' and pg_column_size(theme) < 4000);
