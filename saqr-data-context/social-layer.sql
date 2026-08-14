-- ============================================================
-- SAQR SOCIAL LAYER
-- FOLLOW + BLOCK
-- ============================================================

create table if not exists public.user_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),

  primary key (follower_id, following_id),

  constraint user_follows_no_self
    check (follower_id <> following_id)
);

create index if not exists user_follows_following_idx
on public.user_follows(following_id);

create table if not exists public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),

  primary key (blocker_id, blocked_id),

  constraint user_blocks_no_self
    check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_idx
on public.user_blocks(blocked_id);


-- ============================================================
-- RLS
-- ============================================================

alter table public.user_follows enable row level security;
alter table public.user_blocks enable row level security;

drop policy if exists "follows_select_related" on public.user_follows;
drop policy if exists "follows_insert_own" on public.user_follows;
drop policy if exists "follows_delete_own" on public.user_follows;

create policy "follows_select_related"
on public.user_follows
for select
to authenticated
using (
  follower_id = (select auth.uid())
  or following_id = (select auth.uid())
);

create policy "follows_insert_own"
on public.user_follows
for insert
to authenticated
with check (
  follower_id = (select auth.uid())
);

create policy "follows_delete_own"
on public.user_follows
for delete
to authenticated
using (
  follower_id = (select auth.uid())
);


drop policy if exists "blocks_select_own" on public.user_blocks;
drop policy if exists "blocks_insert_own" on public.user_blocks;
drop policy if exists "blocks_delete_own" on public.user_blocks;

create policy "blocks_select_own"
on public.user_blocks
for select
to authenticated
using (
  blocker_id = (select auth.uid())
  or blocked_id = (select auth.uid())
);

create policy "blocks_insert_own"
on public.user_blocks
for insert
to authenticated
with check (
  blocker_id = (select auth.uid())
);

create policy "blocks_delete_own"
on public.user_blocks
for delete
to authenticated
using (
  blocker_id = (select auth.uid())
);


grant select, insert, delete
on public.user_follows
to authenticated;

grant select, insert, delete
on public.user_blocks
to authenticated;


-- ============================================================
-- PUBLIC PROFILE RPC
-- ============================================================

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
  follower_count bigint,
  following_count bigint,
  is_following boolean,
  is_blocked_by_me boolean,
  is_blocked_by_target boolean,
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
      rank() over (
        order by total_score desc
      )::bigint as rank
    from leaderboard
  ),

  follower_data as (
    select count(*)::bigint as total
    from public.user_follows f
    where f.following_id = target_user_id
  ),

  following_data as (
    select count(*)::bigint as total
    from public.user_follows f
    where f.follower_id = target_user_id
  ),

  relationship as (
    select
      exists (
        select 1
        from public.user_follows f
        where f.follower_id = auth.uid()
          and f.following_id = target_user_id
      ) as is_following,

      exists (
        select 1
        from public.user_blocks b
        where b.blocker_id = auth.uid()
          and b.blocked_id = target_user_id
      ) as is_blocked_by_me,

      exists (
        select 1
        from public.user_blocks b
        where b.blocker_id = target_user_id
          and b.blocked_id = auth.uid()
      ) as is_blocked_by_target
  )

  select
    u.id,

    case
      when auth.uid() = target_user_id
        or coalesce(pr.show_profile, true)
      then coalesce(
        nullif(
          u.raw_user_meta_data ->> 'display_name',
          ''
        ),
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

    coalesce(fd.total, 0),
    coalesce(fgd.total, 0),

    rel.is_following,
    rel.is_blocked_by_me,
    rel.is_blocked_by_target,

    auth.uid() = target_user_id

  from auth.users u
  left join privacy pr
    on true
  left join score_data sd
    on sd.user_id = u.id
  left join ranked r
    on r.user_id = u.id
  cross join follower_data fd
  cross join following_data fgd
  cross join relationship rel

  where u.id = target_user_id;
$$;

revoke all on function public.get_public_profile(uuid)
from public;

grant execute on function public.get_public_profile(uuid)
to authenticated;
