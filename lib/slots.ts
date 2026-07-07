// Single source of truth for bookable time slots.
// Used by the booking form (UI), /api/availability, and /api/book (server validation).

export const TIME_SLOTS = [
  '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM',
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number];

// A job occupies its own slot plus a 1-slot travel/overrun buffer on each side.
// So an existing 12:00 PM booking blocks 11:00 AM, 12:00 PM, and 1:00 PM.
export function blockedSlotsFor(bookedTime: string): string[] {
  const i = TIME_SLOTS.indexOf(bookedTime as TimeSlot);
  if (i === -1) return [bookedTime];
  return [TIME_SLOTS[i - 1], TIME_SLOTS[i], TIME_SLOTS[i + 1]].filter(Boolean) as string[];
}

// Given all booked times for a date, return every slot that can't be booked.
export function unavailableSlots(bookedTimes: string[]): string[] {
  return [...new Set(bookedTimes.flatMap(blockedSlotsFor))];
}
