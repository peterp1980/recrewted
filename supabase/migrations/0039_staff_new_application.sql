-- New applications reach the recruiting team by mail, so nobody waits unseen (11.12.2026).
-- One mail per staff member and vacancy within 15 minutes: several applications at once become one mail.

alter table public.mail_outbox drop constraint mail_outbox_template_check;
alter table public.mail_outbox add constraint mail_outbox_template_check
  check (template in ('application_received', 'knockout_rejection', 'invite_interview', 'rejection', 'question', 'data_request',
                      'assessment_invite', 'profile_link', 'job_alert', 'status_update', 'weekly_report', 'pool_invite',
                      'team_mention', 'team_shortlist', 'vacancy_request',
                      'booking_invite', 'interview_booked', 'interview_cancelled', 'interview_reminder', 'team_booking',
                      'feedback_reminder', 'candidate_survey', 'team_withdrawn', 'feedback_answer',
                      'staff_new_application'));

create or replace function private.notify_staff_new_application() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v record;
begin
  -- Knockouts are answered automatically; everything else needs a person.
  if new.status <> 'screening' then
    return null;
  end if;
  select va.id, va.title, o.name as org into v
  from public.vacancies va join public.organizations o on o.id = va.organization_id where va.id = new.vacancy_id;
  insert into public.mail_outbox (to_email, template, data, send_after)
  select u.email, 'staff_new_application',
         jsonb_build_object('firstName', coalesce(split_part(p.full_name, ' ', 1), ''), 'jobTitle', v.title,
                            'organization', v.org, 'vacancyId', v.id, 'staff', true),
         now() + interval '15 minutes'
  from public.profiles p join auth.users u on u.id = p.id
  where p.role in ('admin', 'recruiter') and u.email is not null
    and not exists (
      select 1 from public.mail_outbox o
      where o.template = 'staff_new_application' and o.to_email = u.email and o.data ->> 'vacancyId' = v.id::text
        and o.sent_at is null and o.cancelled_at is null
    );
  return null;
end;
$$;
revoke execute on function private.notify_staff_new_application() from public, anon, authenticated;
create trigger notify_staff_new_application after insert on public.applications
  for each row execute function private.notify_staff_new_application();
