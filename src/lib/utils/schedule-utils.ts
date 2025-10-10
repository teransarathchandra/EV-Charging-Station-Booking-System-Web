import {
  type TimeSlot,
  type DailySchedule,
  type OperatingHours,
  BACKEND_DAY_TO_ENUM,
} from "@/types";

export function parseTimeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTimeString(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}

export function deduplicateTimeSlots(timeSlots: TimeSlot[]): TimeSlot[] {
  const uniqueSlots = new Map<string, TimeSlot>();

  for (const slot of timeSlots) {
    const key = `${slot.startTime}-${slot.endTime}`;
    if (!uniqueSlots.has(key)) {
      uniqueSlots.set(key, slot);
    }
  }

  return Array.from(uniqueSlots.values());
}

export function sortTimeSlots(timeSlots: TimeSlot[]): TimeSlot[] {
  return [...timeSlots].sort((a, b) => {
    const aStart = parseTimeToMinutes(a.startTime);
    const bStart = parseTimeToMinutes(b.startTime);

    if (aStart !== bStart) {
      return aStart - bStart;
    }

    return parseTimeToMinutes(a.endTime) - parseTimeToMinutes(b.endTime);
  });
}

export function mergeConsecutiveTimeSlots(timeSlots: TimeSlot[]): TimeSlot[] {
  if (timeSlots.length <= 1) return timeSlots;

  const sortedSlots = sortTimeSlots(timeSlots);
  const merged: TimeSlot[] = [];
  let current = { ...sortedSlots[0] };

  for (let i = 1; i < sortedSlots.length; i++) {
    const next = sortedSlots[i];
    const currentEnd = parseTimeToMinutes(current.endTime);
    const nextStart = parseTimeToMinutes(next.startTime);

    if (currentEnd >= nextStart) {
      const nextEnd = parseTimeToMinutes(next.endTime);
      if (nextEnd > currentEnd) {
        current.endTime = next.endTime;
      }
    } else {
      merged.push(current);
      current = { ...next };
    }
  }

  merged.push(current);
  return merged;
}

export function processTimeSlots(timeSlots: TimeSlot[]): TimeSlot[] {
  if (!timeSlots || timeSlots.length === 0) return [];

  const deduplicated = deduplicateTimeSlots(timeSlots);
  const sorted = sortTimeSlots(deduplicated);
  const merged = mergeConsecutiveTimeSlots(sorted);

  return merged;
}

export function formatTimeSlotRange(timeSlot: TimeSlot): string {
  return `${timeSlot.startTime} - ${timeSlot.endTime}`;
}

export function isFullDaySchedule(timeSlots: TimeSlot[]): boolean {
  if (timeSlots.length !== 1) return false;

  const slot = timeSlots[0];
  return (
    (slot.startTime === "00:00" && slot.endTime === "23:59") ||
    (slot.startTime === "00:00" && slot.endTime === "24:00")
  );
}

export function getScheduleDuration(timeSlot: TimeSlot): number {
  const start = parseTimeToMinutes(timeSlot.startTime);
  const end = parseTimeToMinutes(timeSlot.endTime);
  return end - start;
}

export function formatScheduleDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

export function getDayOfWeekKey(dayString: string): string {
  const dayMap: Record<string, string> = {
    Sunday: "SUNDAY",
    Monday: "MONDAY",
    Tuesday: "TUESDAY",
    Wednesday: "WEDNESDAY",
    Thursday: "THURSDAY",
    Friday: "FRIDAY",
    Saturday: "SATURDAY",
  };

  return dayMap[dayString] || dayString.toUpperCase();
}

export function processScheduleData(
  schedule: DailySchedule[]
): DailySchedule[] {
  return schedule.map(day => ({
    ...day,
    timeSlots: day.timeSlots ? processTimeSlots(day.timeSlots) : undefined,
  }));
}

export function deduplicateScheduleDays(
  schedule: DailySchedule[]
): DailySchedule[] {
  const uniqueDays = new Map<string, DailySchedule>();

  for (const day of schedule) {
    const dayKey = getDayOfWeekKey(day.dayOfWeek);
    if (!uniqueDays.has(dayKey)) {
      uniqueDays.set(dayKey, {
        ...day,
        timeSlots: day.timeSlots ? processTimeSlots(day.timeSlots) : undefined,
      });
    } else {
      const existing = uniqueDays.get(dayKey)!;
      if (day.timeSlots && existing.timeSlots) {
        const combinedSlots = [...existing.timeSlots, ...day.timeSlots];
        existing.timeSlots = processTimeSlots(combinedSlots);
      }
    }
  }

  const dayOrder = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];

  return dayOrder
    .map(dayKey => uniqueDays.get(dayKey))
    .filter((day): day is DailySchedule => day !== undefined);
}

/**
 * Converts backend OperatingHours to frontend DailySchedule format
 */
export function convertOperatingHoursToSchedule(
  operatingHours: OperatingHours[]
): DailySchedule[] {
  if (!operatingHours || operatingHours.length === 0) {
    return [];
  }

  // Deduplicate by day of week (take first occurrence)
  const uniqueHours = new Map<string, OperatingHours>();
  for (const hours of operatingHours) {
    if (!uniqueHours.has(hours.dayOfWeek)) {
      uniqueHours.set(hours.dayOfWeek, hours);
    }
  }

  return Array.from(uniqueHours.values()).map(hours => {
    const dayOfWeek = BACKEND_DAY_TO_ENUM[hours.dayOfWeek] || hours.dayOfWeek;

    if (!hours.isOpen) {
      return {
        dayOfWeek,
        isOpen: false,
        timeSlots: [],
      } as DailySchedule;
    }

    return {
      dayOfWeek,
      isOpen: true,
      timeSlots: [
        {
          startTime: hours.startTime,
          endTime: hours.endTime,
        },
      ],
    } as DailySchedule;
  });
}
