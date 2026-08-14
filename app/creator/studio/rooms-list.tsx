'use client'

import { useState } from 'react'
import RoomCard from './room-card'

export default function RoomsList({
  rooms,
  openRoomId,
}: {
  rooms: any[]
  openRoomId?: string
}) {
  const [openId, setOpenId] = useState(
    openRoomId ?? null
  )

  if (!rooms.length) {
    return (
      <div className="rounded-3xl border border-dashed border-border/70 bg-muted/10 p-10 text-center">
        <p className="font-bold text-foreground">
          لا توجد غرف حتى الآن
        </p>

        <p className="mt-2 text-sm text-muted-foreground">
          أنشئ أول غرفة من الزر أعلاه.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          open={openId === room.id}
          onToggle={() =>
            setOpenId((current) =>
              current === room.id
                ? null
                : room.id
            )
          }
        />
      ))}
    </div>
  )
}
