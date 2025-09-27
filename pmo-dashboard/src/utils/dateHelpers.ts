/**
 * Date Helper Utilities
 * Centralized date handling for consistent ISO 8601 format across the application
 */

import { format, parseISO, isValid, differenceInDays } from 'date-fns';

/**
 * Convert any date input to ISO date string (YYYY-MM-DD)
 * This is our standard internal format for all date storage
 */
export const toISODate = (date: any): string => {
  // Handle null/undefined
  if (!date || date === '' || date === null || date === undefined) {
    return new Date().toISOString().split('T')[0];
  }

  // If already a Date object
  if (date instanceof Date) {
    if (isValid(date)) {
      return date.toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0];
  }

  // If it's a string
  if (typeof date === 'string') {
    const trimmed = date.trim();

    // Check if already ISO format
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.split('T')[0];
    }

    // Try parsing as standard date
    const parsed = new Date(trimmed);
    if (isValid(parsed)) {
      return parsed.toISOString().split('T')[0];
    }
  }

  // If it's a number (possible Excel serial)
  if (typeof date === 'number') {
    // Excel dates start from 1900-01-01 (serial number 1)
    if (date >= 1 && date <= 100000) {
      const excelEpoch = new Date(1899, 11, 30);
      const msPerDay = 24 * 60 * 60 * 1000;
      let adjustedSerial = date;
      if (date >= 60) {
        adjustedSerial = date - 1; // Adjust for Excel's leap year bug
      }
      const jsDate = new Date(excelEpoch.getTime() + adjustedSerial * msPerDay);
      if (isValid(jsDate)) {
        return jsDate.toISOString().split('T')[0];
      }
    }
  }

  // Default fallback
  return new Date().toISOString().split('T')[0];
};

/**
 * Parse Excel date formats to ISO string
 * Handles DD-Mon, Mon DD, and other Excel-specific formats
 */
export const parseExcelDate = (value: any, context: string = ''): string => {
  // Handle empty values
  if (!value || value === '' || value === null || value === undefined) {
    return toISODate(null);
  }

  // If already a Date object or number, use standard conversion
  if (value instanceof Date || typeof value === 'number') {
    return toISODate(value);
  }

  // String parsing for Excel-specific formats
  if (typeof value === 'string') {
    const trimmed = value.trim();

    // Handle "auto_generated" special case
    if (trimmed.toLowerCase() === 'auto_generated') {
      return new Date().toISOString().split('T')[0];
    }

    // Handle DD/MM/YYYY format (e.g., "17/09/2025")
    // This is the preferred format for date input
    const ddmmyyyyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (ddmmyyyyMatch) {
      const day = ddmmyyyyMatch[1].padStart(2, '0');
      const month = ddmmyyyyMatch[2].padStart(2, '0');
      const year = ddmmyyyyMatch[3];
      const isoDate = `${year}-${month}-${day}`;
      const date = new Date(isoDate);
      if (isValid(date)) {
        return date.toISOString().split('T')[0];
      }
    }

    // Handle malformed date format "20-25-09-17" (should be "2025-09-17")
    // This pattern appears when Excel corrupts date formatting
    const malformedMatch = trimmed.match(/^(\d{2})-(\d{2})-(\d{2})-(\d{2})$/);
    if (malformedMatch) {
      // Reconstruct as proper ISO date: "20-25-09-17" → "2025-09-17"
      const year = `20${malformedMatch[2]}`; // "25" → "2025"
      const month = malformedMatch[3]; // "09"
      const day = malformedMatch[4]; // "17"
      const reconstructed = `${year}-${month}-${day}`;
      const date = new Date(reconstructed);
      if (isValid(date)) {
        return date.toISOString().split('T')[0];
      }
    }

    const monthMap: { [key: string]: number } = {
      'jan': 0, 'january': 0,
      'feb': 1, 'february': 1,
      'mar': 2, 'march': 2,
      'apr': 3, 'april': 3,
      'may': 4,
      'jun': 5, 'june': 5,
      'jul': 6, 'july': 6,
      'aug': 7, 'august': 7,
      'sep': 8, 'sept': 8, 'september': 8,
      'oct': 9, 'october': 9,
      'nov': 10, 'november': 10,
      'dec': 11, 'december': 11
    };

    // Try DD-Mon format (e.g., "15-Aug", "02-Sep")
    const ddMonMatch = trimmed.match(/^(\d{1,2})[-\s]([a-zA-Z]{3,})$/i);
    if (ddMonMatch) {
      const day = parseInt(ddMonMatch[1]);
      const monthStr = ddMonMatch[2].toLowerCase();

      for (const [key, monthIndex] of Object.entries(monthMap)) {
        if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
          if (day >= 1 && day <= 31) {
            const currentYear = new Date().getFullYear();
            // Use UTC to avoid timezone issues
            const resultDate = new Date(Date.UTC(currentYear, monthIndex, day));
            if (isValid(resultDate)) {
              return resultDate.toISOString().split('T')[0];
            }
          }
          break;
        }
      }
    }

    // Try Mon DD format (e.g., "Mar 11", "Apr 3")
    const monDDMatch = trimmed.match(/^([a-zA-Z]{3,})[\s-](\d{1,2})$/i);
    if (monDDMatch) {
      const monthStr = monDDMatch[1].toLowerCase();
      const day = parseInt(monDDMatch[2]);

      for (const [key, monthIndex] of Object.entries(monthMap)) {
        if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
          if (day >= 1 && day <= 31) {
            const currentYear = new Date().getFullYear();
            // Use UTC to avoid timezone issues
            const resultDate = new Date(Date.UTC(currentYear, monthIndex, day));
            if (isValid(resultDate)) {
              return resultDate.toISOString().split('T')[0];
            }
          }
          break;
        }
      }
    }

    // Try Month DD, YYYY format (e.g., "September 17, 2025")
    const monthDDYearMatch = trimmed.match(/^([a-zA-Z]{3,})\s+(\d{1,2}),?\s+(\d{4})$/i);
    if (monthDDYearMatch) {
      const monthStr = monthDDYearMatch[1].toLowerCase();
      const day = parseInt(monthDDYearMatch[2]);
      const year = parseInt(monthDDYearMatch[3]);

      for (const [key, monthIndex] of Object.entries(monthMap)) {
        if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
          if (day >= 1 && day <= 31) {
            const resultDate = new Date(Date.UTC(year, monthIndex, day));
            if (isValid(resultDate)) {
              return resultDate.toISOString().split('T')[0];
            }
          }
          break;
        }
      }
    }

    // Try standard parsing
    return toISODate(trimmed);
  }

  return toISODate(value);
};

/**
 * Format ISO date string for display
 */
export const formatDate = (
  isoDate: string | Date | null | undefined,
  formatType: 'short' | 'full' | 'relative' | 'medium' = 'medium'
): string => {
  if (!isoDate) return 'N/A';

  try {
    const date = typeof isoDate === 'string' ? parseISO(isoDate) : isoDate;

    if (!isValid(date)) {
      return 'Invalid Date';
    }

    switch (formatType) {
      case 'short':
        // "Sep 15" or "15-Sep"
        return format(date, 'MMM d');

      case 'medium':
        // "Sep 15, 2025"
        return format(date, 'MMM d, yyyy');

      case 'full':
        // "September 15, 2025"
        return format(date, 'MMMM d, yyyy');

      case 'relative':
        // "in 3 days", "overdue by 2 days", "today"
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);

        const days = differenceInDays(targetDate, today);

        if (days === 0) return 'Today';
        if (days === 1) return 'Tomorrow';
        if (days === -1) return 'Yesterday';
        if (days > 0 && days <= 7) return `In ${days} days`;
        if (days < 0 && days >= -7) return `${Math.abs(days)} days ago`;
        if (days > 7 && days <= 30) return `In ${Math.ceil(days / 7)} weeks`;
        if (days < -7 && days >= -30) return `${Math.ceil(Math.abs(days) / 7)} weeks ago`;

        // For dates further out, show the actual date
        return format(date, 'MMM d, yyyy');

      default:
        return format(date, 'MMM d, yyyy');
    }
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
};

/**
 * Format date range for display
 */
export const formatDateRange = (
  startDate: string | Date | null | undefined,
  endDate: string | Date | null | undefined
): string => {
  if (!startDate || !endDate) return 'Date range not available';

  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;

    if (!isValid(start) || !isValid(end)) {
      return 'Invalid date range';
    }

    const startMonth = format(start, 'MMMM');
    const endMonth = format(end, 'MMMM');
    const startDay = format(start, 'd');
    const endDay = format(end, 'd');
    const startYear = format(start, 'yyyy');
    const endYear = format(end, 'yyyy');

    // Same month and year
    if (startMonth === endMonth && startYear === endYear) {
      return `${startMonth} ${startDay}-${endDay}, ${endYear}`;
    }

    // Same year but different months
    if (startYear === endYear) {
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${endYear}`;
    }

    // Different years
    return `${startMonth} ${startDay}, ${startYear} - ${endMonth} ${endDay}, ${endYear}`;
  } catch (error) {
    console.error('Error formatting date range:', error);
    return 'Invalid date range';
  }
};

/**
 * Get current week number
 */
export const getCurrentWeekNumber = (): number => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now.getTime() - start.getTime();
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  return Math.ceil(diff / oneWeek);
};

/**
 * Check if a date is overdue
 */
export const isOverdue = (isoDate: string | Date): boolean => {
  if (!isoDate) return false;

  try {
    const date = typeof isoDate === 'string' ? parseISO(isoDate) : isoDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date < today;
  } catch {
    return false;
  }
};

/**
 * Check if a date is within N days
 */
export const isWithinDays = (isoDate: string | Date, days: number): boolean => {
  if (!isoDate) return false;

  try {
    const date = typeof isoDate === 'string' ? parseISO(isoDate) : isoDate;
    const today = new Date();
    const daysDiff = differenceInDays(date, today);

    return daysDiff >= 0 && daysDiff <= days;
  } catch {
    return false;
  }
};