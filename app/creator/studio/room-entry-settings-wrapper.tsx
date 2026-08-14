import RoomEntrySettings from './room-entry-settings'

export default function RoomEntrySettingsWrapper({
  room,
}: {
  room: {
    id: string
    entry_mode: string
    comment_code: string | null
    require_creator_follow: boolean
  }
}) {
  return (
    <RoomEntrySettings
      roomId={room.id}
      entryMode={room.entry_mode}
      commentCode={room.comment_code}
      requireCreatorFollow={room.require_creator_follow}
    />
  )
}
