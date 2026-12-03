-- Fix of 0035: Postgres regular expressions allow at most 255 repetitions, so the logo check
-- '{1,400}' failed as soon as a logo was set. Length is checked separately now.
alter table public.job_boards drop constraint job_boards_logo_url_check;
alter table public.job_boards add constraint job_boards_logo_url_check
  check (logo_url is null or (logo_url ~ '^(https://|/)\S+$' and char_length(logo_url) <= 400));
