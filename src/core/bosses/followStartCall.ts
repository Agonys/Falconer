import type { DailyBossStartCall, DailyBossStartChange } from './DailyBossNotices';
import type { DailyBossRoom } from './DailyBossRoom';

/** Every seat taken and ready: all the room waits for is the host, who the character is. */
export function isRoomWaitingOnYou(room: DailyBossRoom): boolean {
  return (
    !room.isDeparting &&
    room.hostId === room.youId &&
    room.members.length >= room.seats &&
    room.members.every(({ isReady }) => isReady)
  );
}

function describeChange(previous: DailyBossRoom, room: DailyBossRoom): DailyBossStartChange {
  const gone = previous.members.find(
    (before) => !room.members.some(({ characterId }) => characterId === before.characterId),
  );
  if (gone) return { kind: 'left', name: gone.name };

  const unready = room.members.find(({ isReady }) => !isReady);
  if (unready) return { kind: 'unready', name: unready.name };

  return { kind: 'changed', name: null };
}

/**
 * The question after the room changed, as the game's window asks it: raised when a room seen
 * waiting for someone becomes complete (never for one first seen complete), taken back with the
 * reason when it stops being complete, and gone with the room or once it leaves. A question the
 * player answered stays answered until the room was incomplete again.
 */
export function followStartCall(
  call: DailyBossStartCall | null,
  previous: DailyBossRoom | null,
  room: DailyBossRoom,
): DailyBossStartCall | null {
  if (room.isDeparting || previous?.roomId !== room.roomId) return null;

  const wasWaiting = isRoomWaitingOnYou(previous);
  if (isRoomWaitingOnYou(room)) {
    return wasWaiting ? call : { roomId: room.roomId, change: null, raisedAt: Date.now() };
  }
  if (!wasWaiting) return call;

  return (
    call && { roomId: room.roomId, change: describeChange(previous, room), raisedAt: Date.now() }
  );
}
