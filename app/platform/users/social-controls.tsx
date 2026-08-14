'use client'

import { useFormStatus } from 'react-dom'
import {
  Ban,
  Check,
  UserPlus,
  UserMinus,
  ShieldOff,
} from 'lucide-react'

import {
  blockUser,
  followUser,
  unfollowUser,
  unblockUser,
} from './social-actions'

function ActionButton({
  children,
  variant = 'default',
  disabled = false,
}: {
  children: React.ReactNode
  variant?: 'default' | 'danger'
  disabled?: boolean
}) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={[
        'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50',
        variant === 'danger'
          ? 'border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15'
          : 'bg-primary text-primary-foreground hover:brightness-110',
      ].join(' ')}
    >
      {pending ? 'جارٍ التنفيذ...' : children}
    </button>
  )
}

export default function SocialControls({
  targetUserId,
  isFollowing,
  isBlockedByMe,
  isBlockedByTarget,
}: {
  targetUserId: string
  isFollowing: boolean
  isBlockedByMe: boolean
  isBlockedByTarget: boolean
}) {
  if (isBlockedByTarget) {
    return (
      <div className="mt-5 rounded-2xl border border-border/60 bg-muted/20 p-4 text-center">
        <Ban className="mx-auto size-5 text-muted-foreground" />

        <p className="mt-2 text-sm font-semibold text-foreground">
          هذا المستخدم حظرك
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          لا يمكن إنشاء تفاعل بين الحسابين.
        </p>
      </div>
    )
  }

  if (isBlockedByMe) {
    return (
      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-center">
          <Ban className="mx-auto size-5 text-destructive" />

          <p className="mt-2 text-sm font-semibold text-foreground">
            هذا المستخدم محظور
          </p>
        </div>

        <form
          action={async () => {
            await unblockUser(targetUserId)
          }}
        >
          <ActionButton>
            <ShieldOff className="size-4" />
            إلغاء الحظر
          </ActionButton>
        </form>
      </div>
    )
  }

  return (
    <div className="mt-5 flex flex-col gap-2 sm:flex-row">
      <form
        action={async () => {
          if (isFollowing) {
            await unfollowUser(targetUserId)
          } else {
            await followUser(targetUserId)
          }
        }}
        className="flex-1"
      >
        <ActionButton>
          {isFollowing ? (
            <>
              <Check className="size-4" />
              تتابعه
            </>
          ) : (
            <>
              <UserPlus className="size-4" />
              متابعة
            </>
          )}
        </ActionButton>
      </form>

      <form
        action={async () => {
          await blockUser(targetUserId)
        }}
      >
        <ActionButton variant="danger">
          <Ban className="size-4" />
          حظر
        </ActionButton>
      </form>
    </div>
  )
}
