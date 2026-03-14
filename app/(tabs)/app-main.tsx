import { useEffect } from "react";
import * as Linking from "expo-linking";
import { useAuth } from "@/lib/auth-context";

export default function AppMainScreen() {
  useEffect(() => {
    // Open NetWing app immediately
    const openNetWing = async () => {
      try {
        // Try to open NetWing app
        const url = "com.mivqa.nightbypass://";
        await Linking.openURL(url);
      } catch (error) {
        console.error("Error opening NetWing:", error);
      }
    };

    openNetWing();
  }, []);

  return null;
}
