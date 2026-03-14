import { useEffect } from "react";
import * as Linking from "expo-linking";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-context";
import { Text, View } from "react-native";

export default function AppMainScreen() {
  const { logout } = useAuth();

  useEffect(() => {
    // Open NetWing app using deep link
    const openNetWing = async () => {
      try {
        // Try to open NetWing app with package name
        const url = "com.mivqa.nightbypass://"; // NetWing package
        const canOpen = await Linking.canOpenURL(url);
        
        if (canOpen) {
          await Linking.openURL(url);
        } else {
          // If app not installed, try alternative package names
          const alternatives = [
            "netwing://",
            "com.netwing://",
          ];
          
          for (const altUrl of alternatives) {
            const canOpenAlt = await Linking.canOpenURL(altUrl);
            if (canOpenAlt) {
              await Linking.openURL(altUrl);
              return;
            }
          }
          
          // If no deep link works, show message
          console.log("NetWing app not found. Please install it first.");
        }
      } catch (error) {
        console.error("Error opening NetWing:", error);
      }
    };

    // Open the app after a short delay
    const timer = setTimeout(() => {
      openNetWing();
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-foreground mb-4">
          Opening NetWing...
        </Text>
        <Text className="text-lg text-muted text-center">
          Your application is being launched. Please wait.
        </Text>
      </View>
    </ScreenContainer>
  );
}
