import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivationCode, createActivationCode, isCodeValid } from "./code-utils";

interface AuthContextType {
  isAuthenticated: boolean;
  activeCodes: ActivationCode[];
  authenticate: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  toggleFavorite: (codeId: string) => Promise<void>;
  deleteCode: (codeId: string) => Promise<void>;
  refreshCodes: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// EXACT same keys as website
const STORAGE_KEY = "abn_homs_active_codes";
const VALID_CODES_STORAGE_KEY = "abn_homs_generated_codes";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeCodes, setActiveCodes] = useState<ActivationCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load stored codes on mount
  useEffect(() => {
    loadStoredCodes();
  }, []);

  // Check authentication status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      checkAuthenticationStatus();
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const loadStoredCodes = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const codes: ActivationCode[] = JSON.parse(stored);
        const validCodes = codes.filter(isCodeValid);
        setActiveCodes(validCodes);

        // Update storage with only valid codes
        if (validCodes.length !== codes.length) {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(validCodes));
        }

        setIsAuthenticated(validCodes.length > 0);
      }
    } catch (error) {
      console.error("Failed to load stored codes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAuthenticationStatus = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const codes: ActivationCode[] = JSON.parse(stored);
        const validCodes = codes.filter(isCodeValid);

        if (validCodes.length !== codes.length) {
          setActiveCodes(validCodes);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(validCodes));
          setIsAuthenticated(validCodes.length > 0);
        }
      }
    } catch (error) {
      console.error("Failed to check authentication status:", error);
    }
  };

  const authenticate = async (code: string): Promise<boolean> => {
    try {
      // Validate code format
      if (!/^\d{6}$/.test(code)) {
        console.log("Invalid code format");
        return false;
      }

      // Get valid codes from website storage
      let validCodesArray: any[] = [];
      try {
        const stored = await AsyncStorage.getItem(VALID_CODES_STORAGE_KEY);
        if (stored) {
          validCodesArray = JSON.parse(stored);
          console.log("Valid codes from storage:", validCodesArray);
        }
      } catch (e) {
        console.error("Error reading valid codes:", e);
      }

      // If no codes from website, accept any 6-digit code for testing
      if (!validCodesArray || validCodesArray.length === 0) {
        console.log("No valid codes from website, accepting code:", code);
        // For testing: accept any 6-digit code
        const newCode = createActivationCode(code);
        const updated = [...activeCodes, newCode];

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setActiveCodes(updated);
        setIsAuthenticated(true);
        return true;
      }

      // Check if code exists in valid codes from website
      const codeExists = validCodesArray.some((c: any) => {
        const codeStr = typeof c === 'string' ? c : c.code;
        return codeStr === code;
      });

      if (!codeExists) {
        console.log("Code not found in valid codes:", code);
        return false;
      }

      // Check if code is already used locally
      const alreadyUsed = activeCodes.some((c) => c.code === code);
      if (alreadyUsed) {
        console.log("Code already used:", code);
        return false;
      }

      // Create new activation code
      const newCode = createActivationCode(code);
      const updated = [...activeCodes, newCode];

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setActiveCodes(updated);
      setIsAuthenticated(true);

      console.log("Authentication successful:", code);
      return true;
    } catch (error) {
      console.error("Authentication failed:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setActiveCodes([]);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const toggleFavorite = async (codeId: string) => {
    try {
      const updated = activeCodes.map((c) =>
        c.id === codeId ? { ...c, isFavorite: !c.isFavorite } : c
      );
      setActiveCodes(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  const deleteCode = async (codeId: string) => {
    try {
      const updated = activeCodes.filter((c) => c.id !== codeId);
      setActiveCodes(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setIsAuthenticated(updated.length > 0);
    } catch (error) {
      console.error("Failed to delete code:", error);
    }
  };

  const refreshCodes = async () => {
    await loadStoredCodes();
  };

  const value: AuthContextType = {
    isAuthenticated,
    activeCodes,
    authenticate,
    logout,
    toggleFavorite,
    deleteCode,
    refreshCodes,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
