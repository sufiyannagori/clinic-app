import { parseScheduleRange, timeToMinutes } from "./time";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type AvailabilityStatus = "available" | "unavailable";

export interface DoctorSchedule {
  days: string[];
  time: string;
}

/** True when `now` falls on a scheduled day and within the doctor's time window. */
export function getDoctorAvailability(
  doctor: DoctorSchedule,
  now: Date = new Date()
): AvailabilityStatus {
  const today = DAY_LABELS[now.getDay()];
  if (!doctor.days.includes(today)) {
    return "unavailable";
  }

  const range = parseScheduleRange(doctor.time);
  if (!range) return "unavailable";

  const current = timeToMinutes(
    `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
  );
  const from = timeToMinutes(range.from);
  const to = timeToMinutes(range.to);

  if (to <= from) {
    return current >= from || current <= to ? "available" : "unavailable";
  }

  return current >= from && current <= to ? "available" : "unavailable";
}
