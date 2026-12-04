create table if not exists waitlist (
  id bigserial primary key,
  email text not null,
  use_case text,
  created_at timestamptz not null default now()
);
create unique index if not exists waitlist_email_lower_idx on waitlist (lower(email));
