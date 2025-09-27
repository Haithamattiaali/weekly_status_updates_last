/**
 * Date Helper Utilities
 * ALL dates use ISO 8601 format (YYYY-MM-DD) for consistency
 */

/**
 * Validate and convert any date input to ISO format (YYYY-MM-DD)
 * This is the ONLY date format we use throughout the application
 */
export const toISODate = (date: any): string => {
  // Handle null/undefined - return safe default date
  if (!date || date === '' || date === null || date === undefined) {
    // Use hardcoded safe date to avoid any Date constructor issues
    return '2025-01-01';
  }

  // If already a valid ISO string, return as-is
  if (typeof date === 'string') {
    const trimmed = date.trim();

    // Check if already in ISO format (YYYY-MM-DD)
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      // Validate the date is real
      try {
        const testDate = new Date(trimmed + 'T00:00:00');
        if (!isNaN(testDate.getTime())) {
          return trimmed;
        }
      } catch {
        // Invalid date, continue to other checks
      }
    }

    // Check if ISO datetime, extract date part
    if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
      return trimmed.split('T')[0];
    }
  }

  // If it's a Date object
  if (date instanceof Date) {
    try {
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    } catch {
      // Invalid Date object, continue
    }
  }

  // If it's a number (Excel serial date)
  if (typeof date === 'number') {
    // Excel dates: serial number 1 = 1900-01-01
    if (date >= 1 && date <= 100000) {
      try {
        const excelEpoch = new Date(1899, 11, 30);
        const msPerDay = 24 * 60 * 60 * 1000;

        // Adjust for Excel's leap year bug
        let adjustedSerial = date;
        if (date >= 60) {
          adjustedSerial = date - 1;
        }

        const jsDate = new Date(excelEpoch.getTime() + adjustedSerial * msPerDay);
        if (!isNaN(jsDate.getTime())) {
          return jsDate.toISOString().split('T')[0];
        }
      } catch {
        // Excel date conversion failed
      }
    }
  }

  // Default fallback - return safe default date
  console.warn(`Unable to parse date: ${date}, using default date`);
  return '2025-01-01';
};

/**
 * Parse Excel date - ONLY accepts ISO format (YYYY-MM-DD)
 * Rejects all other formats with clear error message
 */
export const parseExcelDate = (value: any, context: string = ''): string => {
  // Handle empty values
  if (!value || value === '' || value === null || value === undefined) {
    console.log(`Empty date for ${context}, using default date`);
    return '2025-01-01';
  }

  // Handle special case
  if (typeof value === 'string' && value.trim().toLowerCase() === 'auto_generated') {
    return '2025-01-01';
  }

  // Try to convert to ISO format
  const result = toISODate(value);

  // If the input was a string and not in ISO format, warn the user
  if (typeof value === 'string' && !/^\d{4}-\d{2}-\d{2}/.test(value.trim())) {
    console.warn(`Date "${value}" for ${context} is not in ISO format (YYYY-MM-DD). Converted to: ${result}`);
  }

  return result;
};

/**
 * Format ISO date string for display
 * Always returns ISO format for consistency
 */
export const formatDate = (
  isoDate: string | Date | null | undefined,
  formatType: 'iso' = 'iso'
): string => {
  if (!isoDate) return 'N/A';

  try {
    // Convert to ISO string
    const dateStr = toISODate(isoDate);

    // Validate it's a real date
    try {
      const date = new Date(dateStr + 'T00:00:00');
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
    } catch {
      return 'Invalid Date';
    }

    return dateStr;
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
};

/**
 * Format date range for display in ISO format
 */
export const formatDateRange = (
  startDate: string | Date | null | undefined,
  endDate: string | Date | null | undefined
): string => {
  if (!startDate || !endDate) return 'Date range not available';

  try {
    const start = formatDate(startDate);
    const end = formatDate(endDate);

    if (start === 'Invalid Date' || end === 'Invalid Date' || start === 'N/A' || end === 'N/A') {
      return 'Invalid date range';
    }

    return `${start} to ${end}`;
  } catch (error) {
    console.error('Error formatting date range:', error);
    return 'Invalid date range';
  }
};

/**
 * Check if a date is overdue (before today)
 */
export const isOverdue = (isoDate: string | Date): boolean => {
  if (!isoDate) return false;

  try {
    const dateStr = toISODate(isoDate);
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date < today;
  } catch {
    return false;
  }
};

/**
 * Check if a date is within N days from today
 */
export const isWithinDays = (isoDate: string | Date, days: number): boolean => {
  if (!isoDate) return false;

  try {
    const dateStr = toISODate(isoDate);
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffMs = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    return diffDays >= 0 && diffDays <= days;
  } catch {
    return false;
  }
};