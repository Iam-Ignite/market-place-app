import { WeeklyHours, OpeningHours } from '@/src/types';

/**
 * Check if a provider is currently open based on their opening hours
 * @param openingHours The provider's weekly opening hours
 * @param currentDate Optional date to check (defaults to now)
 * @returns true if the provider is currently open, false otherwise
 */
export function isProviderOpen(
  openingHours?: WeeklyHours,
  currentDate: Date = new Date()
): boolean {
  if (!openingHours) {
    return true; // Assume open if no hours specified
  }

  // Get current day of week (0 = Sunday, 1 = Monday, etc.)
  const dayOfWeek = currentDate.getDay();
  const dayNames: (keyof WeeklyHours)[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];

  const todayName = dayNames[dayOfWeek];
  const todayHours = openingHours[todayName];

  if (!todayHours || todayHours.closed) {
    return false;
  }

  // Get current time in HH:MM format
  const currentTimeString = currentDate.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  });

  // Compare times
  return (
    currentTimeString >= todayHours.open &&
    currentTimeString <= todayHours.close
  );
}

/**
 * Get the status text for a provider (e.g., "Open now", "Closed", "Opens at 9:00 AM")
 * @param openingHours The provider's weekly opening hours
 * @param currentDate Optional date to check (defaults to now)
 * @returns Status text string
 */
export function getProviderStatus(
  openingHours?: WeeklyHours,
  currentDate: Date = new Date()
): string {
  if (!openingHours) {
    return 'Hours not available';
  }

  const isOpen = isProviderOpen(openingHours, currentDate);

  if (isOpen) {
    return 'Open now';
  }

  // Get today's hours
  const dayOfWeek = currentDate.getDay();
  const dayNames: (keyof WeeklyHours)[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];

  const todayName = dayNames[dayOfWeek];
  const todayHours = openingHours[todayName];

  if (!todayHours || todayHours.closed) {
    // Find next open day
    for (let i = 1; i <= 7; i++) {
      const nextDayIndex = (dayOfWeek + i) % 7;
      const nextDayName = dayNames[nextDayIndex];
      const nextDayHours = openingHours[nextDayName];

      if (nextDayHours && !nextDayHours.closed) {
        const dayLabel = i === 1 ? 'tomorrow' : nextDayName;
        return `Opens ${dayLabel} at ${formatTime(nextDayHours.open)}`;
      }
    }
    return 'Closed';
  }

  // Closed now but opens later today
  return `Opens at ${formatTime(todayHours.open)}`;
}

/**
 * Format time from 24-hour format to 12-hour format
 * @param time Time string in HH:MM format (24-hour)
 * @returns Formatted time string (e.g., "9:00 AM")
 */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

/**
 * Get opening hours for today
 * @param openingHours The provider's weekly opening hours
 * @param currentDate Optional date to check (defaults to now)
 * @returns Today's opening hours or null if closed
 */
export function getTodayHours(
  openingHours?: WeeklyHours,
  currentDate: Date = new Date()
): OpeningHours | null {
  if (!openingHours) {
    return null;
  }

  const dayOfWeek = currentDate.getDay();
  const dayNames: (keyof WeeklyHours)[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];

  const todayName = dayNames[dayOfWeek];
  return openingHours[todayName] || null;
}
