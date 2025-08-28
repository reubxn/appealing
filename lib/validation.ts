export interface ValidationResult {
  isValid: boolean;
  message?: string;
  type: 'error' | 'warning' | 'info';
}

/**
 * Validates a raw mark input against the total possible marks
 */
export function validateRawMark(mark: number, total: number): ValidationResult {
  // Check if mark is a valid number
  if (!Number.isFinite(mark)) {
    return {
      isValid: false,
      message: "Please enter a valid number",
      type: 'error'
    };
  }

  // Check if mark is negative
  if (mark < 0) {
    return {
      isValid: false,
      message: "Mark cannot be negative",
      type: 'error'
    };
  }

  // Check if mark exceeds total
  if (mark > total) {
    return {
      isValid: false,
      message: `Mark cannot exceed ${total} (the total possible marks)`,
      type: 'error'
    };
  }

  // Check for very low marks (potential warning)
  if (mark < total * 0.1) {
    return {
      isValid: true,
      message: "This is a very low mark. Double-check your input.",
      type: 'warning'
    };
  }

  // Check for perfect or near-perfect marks (potential info)
  if (mark >= total * 0.95) {
    return {
      isValid: true,
      message: "Excellent mark! Appeals may not be necessary.",
      type: 'info'
    };
  }

  // Valid mark with no special conditions
  return {
    isValid: true,
    type: 'info'
  };
}

/**
 * Validates mark input as string and converts to number
 */
export function validateMarkInput(input: string, total: number): ValidationResult & { value?: number } {
  // Remove any non-numeric characters except decimal point
  const cleanInput = input.replace(/[^0-9.]/g, '');
  
  // Check for empty input
  if (cleanInput === '') {
    return {
      isValid: false,
      message: "Please enter your raw mark",
      type: 'error'
    };
  }

  // Parse the number
  const numValue = parseFloat(cleanInput);
  
  // Validate the parsed number
  const validation = validateRawMark(numValue, total);
  
  return {
    ...validation,
    value: validation.isValid ? Math.round(numValue) : undefined
  };
}

/**
 * Gets helpful suggestions for out-of-range values
 */
export function getMarkSuggestion(mark: number, total: number): string {
  if (mark > total) {
    return `Try entering a value between 0 and ${total}`;
  }
  
  if (mark < 0) {
    return "Enter a positive number";
  }
  
  return "Enter a valid mark";
}

/**
 * Checks if a mark is within a reasonable range for appeals consideration
 */
export function isMarkAppealWorthy(mark: number, total: number): boolean {
  // Generally, appeals are most worthwhile for marks that are close to grade boundaries
  // Very low marks (< 20%) or very high marks (> 95%) are less likely to benefit from appeals
  const percentage = mark / total;
  return percentage >= 0.2 && percentage <= 0.95;
}