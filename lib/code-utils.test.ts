import { describe, it, expect, beforeEach } from "vitest";
import {
  generateRandomCode,
  generateMultipleCodes,
  createActivationCode,
  isCodeValid,
  getRemainingTime,
  validateCodeFormat,
} from "./code-utils";

describe("Code Utilities", () => {
  describe("generateRandomCode", () => {
    it("should generate a 6-digit code", () => {
      const code = generateRandomCode();
      expect(code).toMatch(/^\d{6}$/);
    });

    it("should generate different codes", () => {
      const codes = new Set();
      for (let i = 0; i < 100; i++) {
        codes.add(generateRandomCode());
      }
      expect(codes.size).toBeGreaterThan(90); // Allow some duplicates by chance
    });
  });

  describe("generateMultipleCodes", () => {
    it("should generate the requested number of codes", () => {
      const codes = generateMultipleCodes(10);
      expect(codes).toHaveLength(10);
    });

    it("should generate unique codes", () => {
      const codes = generateMultipleCodes(50);
      const uniqueCodes = new Set(codes);
      expect(uniqueCodes.size).toBe(50);
    });

    it("should generate codes in correct format", () => {
      const codes = generateMultipleCodes(5);
      codes.forEach((code) => {
        expect(code).toMatch(/^\d{6}$/);
      });
    });
  });

  describe("createActivationCode", () => {
    it("should create an activation code with correct structure", () => {
      const code = createActivationCode("123456");
      expect(code).toHaveProperty("id");
      expect(code).toHaveProperty("code", "123456");
      expect(code).toHaveProperty("createdAt");
      expect(code).toHaveProperty("expiresAt");
      expect(code).toHaveProperty("isActive", true);
      expect(code).toHaveProperty("isFavorite", false);
    });

    it("should set expiration to 7 days from now", () => {
      const code = createActivationCode("123456");
      const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
      const expectedExpiry = code.createdAt + sevenDaysInMs;
      expect(code.expiresAt).toBe(expectedExpiry);
    });
  });

  describe("isCodeValid", () => {
    it("should return true for valid code", () => {
      const code = createActivationCode("123456");
      expect(isCodeValid(code)).toBe(true);
    });

    it("should return false for expired code", () => {
      const code = createActivationCode("123456");
      code.expiresAt = Date.now() - 1000; // Expired 1 second ago
      expect(isCodeValid(code)).toBe(false);
    });

    it("should return false for inactive code", () => {
      const code = createActivationCode("123456");
      code.isActive = false;
      expect(isCodeValid(code)).toBe(false);
    });
  });

  describe("getRemainingTime", () => {
    it("should return 'Expired' for past timestamp", () => {
      const pastTime = Date.now() - 1000;
      expect(getRemainingTime(pastTime)).toBe("Expired");
    });

    it("should return days and hours for future timestamp", () => {
      const futureTime = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
      const remaining = getRemainingTime(futureTime);
      expect(remaining).toMatch(/^\d+d \d+h$/);
    });

    it("should return hours and minutes for near future", () => {
      const futureTime = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
      const remaining = getRemainingTime(futureTime);
      expect(remaining).toMatch(/^\d+h \d+m$/);
    });

    it("should return minutes for very near future", () => {
      const futureTime = Date.now() + 30 * 60 * 1000; // 30 minutes
      const remaining = getRemainingTime(futureTime);
      expect(remaining).toMatch(/^\d+m$/);
    });
  });

  describe("validateCodeFormat", () => {
    it("should accept valid 6-digit codes", () => {
      expect(validateCodeFormat("123456")).toBe(true);
      expect(validateCodeFormat("000000")).toBe(true);
      expect(validateCodeFormat("999999")).toBe(true);
    });

    it("should reject codes with less than 6 digits", () => {
      expect(validateCodeFormat("12345")).toBe(false);
      expect(validateCodeFormat("1234")).toBe(false);
    });

    it("should reject codes with more than 6 digits", () => {
      expect(validateCodeFormat("1234567")).toBe(false);
    });

    it("should reject non-numeric codes", () => {
      expect(validateCodeFormat("12345a")).toBe(false);
      expect(validateCodeFormat("abcdef")).toBe(false);
    });

    it("should reject empty codes", () => {
      expect(validateCodeFormat("")).toBe(false);
    });
  });
});
