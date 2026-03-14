import React, { createContext, useContext, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateMultipleCodes } from "./code-utils";

interface GeneratedCode {
  code: string;
  generatedAt: number;
  distributed: boolean;
}

interface AdminContextType {
  generatedCodes: GeneratedCode[];
  generateCodes: (count: number) => Promise<void>;
  clearGeneratedCodes: () => Promise<void>;
  markAsDistributed: (code: string) => Promise<void>;
  deleteGeneratedCode: (code: string) => Promise<void>;
  loadGeneratedCodes: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_STORAGE_KEY = "abn_homs_generated_codes";

export function AdminProvider({ children }: { children: ReactNode }) {
  const [generatedCodes, setGeneratedCodes] = useState<GeneratedCode[]>([]);

  const generateCodes = async (count: number) => {
    try {
      const codes = generateMultipleCodes(count);
      const newCodes: GeneratedCode[] = codes.map((code) => ({
        code,
        generatedAt: Date.now(),
        distributed: false,
      }));

      const updated = [...generatedCodes, ...newCodes];
      setGeneratedCodes(updated);
      await AsyncStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to generate codes:", error);
    }
  };

  const clearGeneratedCodes = async () => {
    try {
      setGeneratedCodes([]);
      await AsyncStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear generated codes:", error);
    }
  };

  const markAsDistributed = async (code: string) => {
    try {
      const updated = generatedCodes.map((c) =>
        c.code === code ? { ...c, distributed: true } : c
      );
      setGeneratedCodes(updated);
      await AsyncStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to mark code as distributed:", error);
    }
  };

  const deleteGeneratedCode = async (code: string) => {
    try {
      const updated = generatedCodes.filter((c) => c.code !== code);
      setGeneratedCodes(updated);
      await AsyncStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Failed to delete generated code:", error);
    }
  };

  const loadGeneratedCodes = async () => {
    try {
      const stored = await AsyncStorage.getItem(ADMIN_STORAGE_KEY);
      if (stored) {
        const codes: GeneratedCode[] = JSON.parse(stored);
        setGeneratedCodes(codes);
      }
    } catch (error) {
      console.error("Failed to load generated codes:", error);
    }
  };

  const value: AdminContextType = {
    generatedCodes,
    generateCodes,
    clearGeneratedCodes,
    markAsDistributed,
    deleteGeneratedCode,
    loadGeneratedCodes,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within AdminProvider");
  }
  return context;
}
