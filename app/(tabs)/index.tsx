import { ScrollView, Text, View, TextInput, Pressable, ActivityIndicator, Alert } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-context";
import { validateCodeFormat } from "@/lib/code-utils";
import { LockIcon } from "@/components/ui/lock-icon";

export default function HomeScreen() {
  const router = useRouter();
  const { authenticate, isAuthenticated } = useAuth();
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuthenticate = async () => {
    if (!validateCodeFormat(code)) {
      setError("Please enter a valid 6-digit code");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const success = await authenticate(code);

      if (success) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCode("");
        // Navigate to active codes screen
        router.push("/(tabs)/codes");
      } else {
        setError("Invalid code. Please try again.");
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
      await WebBrowser.openBrowserAsync("https://t.me/ABN_KING_HOMS");
    } catch (error) {
      setError("Failed to open Telegram. Please visit t.me/ABN_KING_HOMS manually.");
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
              />
              <Pressable
                onPress={() => setShowCode(!showCode)}
                style={({ pressed }) => [
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Text className="text-primary text-2xl">
                  {showCode ? "👁" : "🔒"}
                </Text>
              </Pressable>
            </View>

            {error && (
              <Text className="text-error text-sm mt-3 text-center">
                {error}
              </Text>
            )}
          </View>

          {/* Buttons Section */}
          <View className="gap-3 mb-12">
            {/* Get Key Button */}
            <Pressable
              onPress={handleGetKey}
              disabled={isLoading}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <View className="bg-primary rounded-2xl py-4 px-6 items-center">
              <Text className="text-background font-bold text-lg">
                📱 Get Key on Telegram
              </Text>
              </View>
            </Pressable>

            {/* Authenticate Button */}
            <Pressable
              onPress={handleAuthenticate}
              disabled={isLoading || !code}
              style={({ pressed }) => [
                {
                  opacity: pressed && !isLoading ? 0.85 : isLoading ? 0.6 : 1,
                  transform: [{ scale: pressed && !isLoading ? 0.97 : 1 }],
                },
              ]}
            >
              <View className="bg-surface border border-primary rounded-2xl py-4 px-6 items-center flex-row justify-center gap-2">
                {isLoading ? (
                  <ActivityIndicator color="#4a9eff" />
                ) : null}
                <Text className="text-foreground font-bold text-lg">
                  {isLoading ? "Authenticating..." : "Authenticate"}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Contact Info */}
          <View className="items-center mt-auto pt-8 border-t border-border">
            <Text className="text-muted text-sm mb-2">Need Help?</Text>
            <Text className="text-primary font-semibold text-base">
              +905516453111
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
