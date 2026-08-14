-- SAQR PROFILE / AVATARS / PRIVACY

create table if not exists public.user_privacy_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  show_profile boolean not null default true,
  show_activity boolean not null default true,
  show_on_leaderboard boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.user_privacy_settings enable row level security;

drop policy if exists "privacy_select_own" on public.user_privacy_settings;
drop policy if exists "privacy_insert_own" on public.user_privacy_settings;
drop policy if exists "privacy_update_own" on public.user_privacy_settings;

create policy "privacy_select_own"
on public.user_privacy_settings
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "privacy_insert_own"
on public.user_privacy_settings
for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "privacy_update_own"
on public.user_privacy_settings
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

grant select, insert, update
on public.user_privacy_settings
to authenticated;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update
set public = true;

drop policy if exists "avatars_insert_own" on storage.objects;
drop policy if exists "avatars_update_own" on storage.objects;

create policy "avatars_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "avatars_update_own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop function if exists public.get_leaderboard();

create function public.get_leaderboard()
returns table (
  user_id uuid,
  nickname text,
  avatar_url text,
  total_score bigint
)
language sql
security definer
set search_path = public, auth
as $$
  with scores as (
    select
      p.user_id,
      sum(p.score)::bigint as total_score
    from public.players p
    where p.user_id is not null
    group by p.user_id
  ),
  latest_players as (
    select distinct on (p.user_id)
      p.user_id,
      p.nickname
    from public.players p
    where p.user_id is not null
    order by p.user_id, p.joined_at desc, p.id desc
  )
  select
    s.user_id,
    coalesce(
      nullif(u.raw_user_meta_data ->> 'display_name', ''),
      lp.nickname,
      'مستخدم صقر'
    ) as nickname,
    u.raw_user_meta_data ->> 'avatar_url' as avatar_url,
    s.total_score
  from scores s
  left join latest_players lp on lp.user_id = s.user_id
  left join auth.users u on u.id = s.user_id
  left join public.user_privacy_settings ps on ps.user_id = s.user_id
  where coalesce(ps.show_on_leaderboard, true) = true
  order by s.total_score desc, s.user_id;
$$;

revoke all on function public.get_leaderboard() from public;
grant execute on function public.get_leaderboard() to authenticated;

drop function if exists public.get_public_profile(uuid);

create function public.get_public_profile(target_user_id uuid)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_score bigint,
  participation_count bigint,
  rank bigint,
  profile_visible boolean,
  activity_visible boolean,
  leaderboard_visible boolean,
  is_owner boolean
)
language sql
security definer
set search_path = public, auth
as $$
  with privacy as (
    select
      coalesce(show_profile, true) as show_profile,
      coalesce(show_activity, true) as show_activity,
      coalesce(show_on_leaderboard, true) as show_on_leaderboard
    from public.user_privacy_settings
    where user_id = target_user_id
  ),
  score_data as (
    select
      p.user_id,
      sum(p.score)::bigint as total_score,
      count(*)::bigint as participation_count
    from public.players p
    where p.user_id = target_user_id
    group by p.user_id
  ),
  leaderboard as (
    select
      p.user_id,
      sum(p.score)::bigint as total_score
    from public.players p
    where p.user_id is not null
    group by p.user_id
  ),
  ranked as (
    select
      user_id,
      rank() over (order by total_score desc)::bigint as rank
    from leaderboard
  )
  select
    u.id,
    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_profile, true)
      then coalesce(
        nullif(u.raw_user_meta_data ->> 'display_name', ''),
        'مستخدم صقر'
      )
      else 'مستخدم صقر'
    end,
    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_profile, true)
      then u.raw_user_meta_data ->> 'avatar_url'
      else null
    end,
    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_profile, true)
      then coalesce(sd.total_score, 0)
      else null
    end,
    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_activity, true)
      then coalesce(sd.participation_count, 0)
      else null
    end,
    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_on_leaderboard, true)
      then r.rank
      else null
    end,
    coalesce(pr.show_profile, true),
    coalesce(pr.show_activity, true),
    coalesce(pr.show_on_leaderboard, true),
    auth.uid() = target_user_id
  from auth.users u
  left join privacy pr on true
  left join score_data sd on sd.user_id = u.id
  left join ranked r on r.user_id = u.id
  where u.id = target_user_id;
$$;

revoke all on function public.get_public_profile(uuid) from public;
grant execute on function public.get_public_profile(uuid) to authenticated;
