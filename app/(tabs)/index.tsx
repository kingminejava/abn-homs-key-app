import { ScrollView, View, Text, TextInput, Pressable } from "react-native";
import { useState } from "react";
import * as WebBrowser from "expo-web-browser";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-context";
import { validateCodeFormat } from "@/lib/code-utils";
import { LockIcon } from "@/components/ui/lock-icon";
import AppMainScreen from "./app-main";

export default function HomeScreen() {
  const { authenticate, isAuthenticated, logout } = useAuth();
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // If authenticated, show the main app screen
  if (isAuthenticated) {
    return <AppMainScreen />;
  }

  const handleAuthenticate = async () => {
    if (!validateCodeFormat(code)) {
      setError("Please enter a valid 6-digit code");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const success = await authenticate(code);

      if (success) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSuccessMessage("✓ Code activated! Opening app...");
        setCode("");
        // App will automatically show main screen due to isAuthenticated state change
      } else {
        setError("❌ Invalid code. Code not found or already used.");
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err) {
      setError("Authentication failed. Please try again.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetKey = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await WebBrowser.openBrowserAsync("https://t.me/ABN_KIGN_HOMS");
    } catch (error) {
      setError("Failed to open Telegram. Please visit t.me/ABN_KIGN_HOMS manually.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-6 py-8">
          {/* Lock Icon */}
          <View className="items-center mb-8">
            <View className="w-24 h-24 bg-surface rounded-3xl items-center justify-center mb-6">
              <LockIcon size={56} />
            </View>
          </View>

          {/* App Title */}
          <View className="items-center mb-12">
            <Text className="text-4xl font-bold text-foreground mb-2">
              Welcome
            </Text>
            <Text className="text-2xl font-semibold text-primary">
              ABN.HOMS
            </Text>
          </View>

          {/* Code Input Section */}
          <View className="mb-8">
            <View className="bg-surface rounded-2xl p-4 flex-row items-center">
              <TextInput
                placeholder="Enter Your Key"
                placeholderTextColor="#a0a0a0"
                value={code}
                onChangeText={setCode}
                secureTextEntry={!showCode}
                keyboardType="number-pad"
                maxLength={6}
                className="flex-1 text-white text-lg font-semibold"
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowCode(!showCode)}
                style={({ pressed }) => [
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Text className="text-2xl">{showCode ? "👁️" : "🔒"}</Text>
              </Pressable>
            </View>
          </View>

          {/* Error Message */}
          {error && (
            <View className="bg-red-900 bg-opacity-20 border border-red-500 rounded-lg p-3 mb-6">
              <Text className="text-red-400 text-center text-sm">{error}</Text>
            </View>
          )}

          {/* Success Message */}
          {successMessage && (
            <View className="bg-green-900 bg-opacity-20 border border-green-500 rounded-lg p-3 mb-6">
              <Text className="text-green-400 text-center text-sm">{successMessage}</Text>
            </View>
          )}

          {/* Get Key Button */}
          <Pressable
            onPress={handleGetKey}
            style={({ pressed }) => [
              { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}
            className="bg-primary rounded-2xl py-4 px-6 mb-4"
          >
            <Text className="text-white text-center font-bold text-lg">
              🔑 Get Key on Telegram
            </Text>
          </Pressable>

          {/* Authenticate Button */}
          <Pressable
            onPress={handleAuthenticate}
            disabled={isLoading || code.length !== 6}
            style={({ pressed }) => [
              { opacity: pressed && !isLoading ? 0.8 : 1, transform: [{ scale: pressed && !isLoading ? 0.98 : 1 }] },
            ]}
            className={`rounded-2xl py-4 px-6 mb-12 border-2 ${
              code.length === 6 ? "border-primary" : "border-border"
            }`}
          >
            <Text className={`text-center font-bold text-lg ${
              code.length === 6 ? "text-primary" : "text-muted"
            }`}>
              {isLoading ? "Verifying..." : "Authenticate"}
            </Text>
          </Pressable>

          {/* Contact Info */}
          <View className="items-center">
            <Text className="text-muted text-sm mb-2">Need Help?</Text>
            <Text className="text-primary font-semibold text-lg">+905516453111</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
