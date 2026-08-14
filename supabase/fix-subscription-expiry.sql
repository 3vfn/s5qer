-- ============================================================
-- تصحيح: مركزية فحص صلاحية الاشتراك (يتحقق من current_period_end)
-- شغّل هذا الملف بعد games-and-subscriptions.sql
-- ============================================================

-- دالة أساسية: هل عند المبدع اشتراك PRO/STUDIO فعّال الآن؟
-- (تُستخدم من can_creator_use_game وأي مكان ثاني يحتاج نفس الفحص)
drop function if exists public.has_creator_pro_access(uuid);

create function public.has_creator_pro_access(p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.creator_subscriptions cs
    where cs.user_id = p_user_id
      and cs.status = 'active'
      and cs.plan in ('pro', 'studio')
      and (
        cs.current_period_end is null
        or cs.current_period_end > now()
      )
  );
$$;

revoke all on function public.has_creator_pro_access(uuid) from public;
grant execute on function public.has_creator_pro_access(uuid) to authenticated;

-- إعادة تعريف can_creator_use_game لتعتمد على الدالة أعلاه
-- بدل تكرار منطق الاشتراك بنفسها (مصدر حقيقة واحد)
drop function if exists public.can_creator_use_game(uuid, text);

create function public.can_creator_use_game(p_user_id uuid, p_game_id text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select
    case
      when g.tier = 'free' then true
      else public.has_creator_pro_access(p_user_id)
    end
  from public.games g
  where g.id = p_game_id
    and g.status = 'active';
$$;

revoke all on function public.can_creator_use_game(uuid, text) from public;
grant execute on function public.can_creator_use_game(uuid, text) to authenticated;
