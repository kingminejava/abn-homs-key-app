/**
 * Code Generation and Validation Utilities
 */

export interface ActivationCode {
  id: string;
  code: string;
  createdAt: number; // timestamp
  expiresAt: number; // timestamp
  isActive: boolean;
  isFavorite: boolean;
}

/**
 * Generate a random 6-digit code
 */
export function generateRandomCode(): string {
  const min = 100000;
  const max = 999999;
  const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;
  return randomNum.toString();
}

/**
 * Generate multiple random codes
 */
export function generateMultipleCodes(count: number): string[] {
  const codes: string[] = [];
  const usedCodes = new Set<string>();

  while (codes.length < count) {
    const code = generateRandomCode();
    if (!usedCodes.has(code)) {
      codes.push(code);
      usedCodes.add(code);
    }
  }

  return codes;
}

/**
 * Create an activation code object
 */
export function createActivationCode(code: string): ActivationCode {
  const now = Date.now();
  const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

  return {
    id: `${code}-${now}`,
    code,
    createdAt: now,
    expiresAt: now + sevenDaysInMs,
    isActive: true,
    isFavorite: false,
  };
}

/**
 * Check if a code is still valid
 */
export function isCodeValid(code: ActivationCode): boolean {
  return code.isActive && Date.now() < code.expiresAt;
}

/**
 * Get remaining time for a code in human-readable format
 */
export function getRemainingTime(expiresAt: number): string {
  const now = Date.now();
  const remainingMs = expiresAt - now;

  if (remainingMs <= 0) {
    return "Expired";
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Validate code format (must be 6 digits)
 */
export function validateCodeFormat(code: string): boolean {
  return /^\d{6}$/.test(code);
}
