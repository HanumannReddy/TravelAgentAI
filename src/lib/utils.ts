import { clsx, type ClassValue } from "clsx";
import { format, addDays } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function resolveRelativeDate(label: string) {
  const normalized = label.toLowerCase();
  const today = new Date();

  if (normalized.includes("day after tomorrow")) {
    return addDays(today, 2);
  }

  if (normalized.includes("tomorrow")) {
    return addDays(today, 1);
  }

  return today;
}

export function formatIntentDate(label: string) {
  return format(resolveRelativeDate(label), "yyyy-MM-dd");
}

export function minutesToDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

export function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
