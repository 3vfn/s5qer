create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'viewer',
  created_at timestamptz not null default now(),

  constraint user_roles_valid_role
    check (role in ('viewer', 'creator', 'admin'))
);

alter table public.user_roles enable row level security;

drop policy if exists "roles_select_own" on public.user_roles;

create policy "roles_select_own"
on public.user_roles
for select
to authenticated
using (user_id = (select auth.uid()));

grant select on public.user_roles to authenticated;

insert into public.user_roles (user_id, role)
select id, 'viewer'
from auth.users
where not exists (
  select 1
  from public.user_roles
  where public.user_roles.user_id = auth.users.id
);
