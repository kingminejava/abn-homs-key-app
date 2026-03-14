import { ScrollView, View, Text, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-context";
import * as Haptics from "expo-haptics";

export default function AppMainScreen() {
  const { logout, activeCodes } = useAuth();

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await logout();
  };

  const getTimeRemaining = (expiresAt: number) => {
    const now = Date.now();
    const diff = expiresAt - now;

    if (diff <= 0) return "Expired";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 py-8">
          {/* Header */}
          <View className="mb-8">
            <Text className="text-4xl font-bold text-foreground mb-2">
              Welcome
            </Text>
            <Text className="text-lg text-muted">
              ABN.HOMS Application
            </Text>
          </View>

          {/* Status Card */}
          <View className="bg-green-900 bg-opacity-20 border border-green-500 rounded-2xl p-6 mb-8">
            <Text className="text-green-400 font-bold text-lg mb-2">
              ✓ App Unlocked
            </Text>
            <Text className="text-green-300 text-sm">
              Your application is now active and ready to use.
            </Text>
          </View>

          {/* Active Codes Section */}
          <View className="mb-8">
            <Text className="text-xl font-bold text-foreground mb-4">
              Active Codes ({activeCodes.length})
            </Text>

            {activeCodes.length === 0 ? (
              <View className="bg-surface rounded-xl p-4">
                <Text className="text-muted text-center">No active codes</Text>
              </View>
            ) : (
              <View className="gap-3">
                {activeCodes.map((code) => (
                  <View
                    key={code.id}
                    className="bg-surface rounded-xl p-4 border border-border"
                  >
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="text-primary font-bold text-lg">
                        {code.code}
                      </Text>
                      {code.isFavorite && (
                        <Text className="text-lg">⭐</Text>
                      )}
                    </View>
                    <View className="flex-row justify-between">
                      <Text className="text-muted text-sm">
                        Time Remaining:
                      </Text>
                      <Text className="text-primary font-semibold text-sm">
                        {getTimeRemaining(code.expiresAt)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Features Section */}
          <View className="mb-8">
            <Text className="text-xl font-bold text-foreground mb-4">
              Features
            </Text>
            <View className="gap-3">
              <View className="bg-surface rounded-xl p-4 flex-row items-start gap-3">
                <Text className="text-2xl">📱</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">
                    Full Access
                  </Text>
                  <Text className="text-muted text-sm">
                    Complete app functionality available
                  </Text>
                </View>
              </View>
              <View className="bg-surface rounded-xl p-4 flex-row items-start gap-3">
                <Text className="text-2xl">⏰</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">
                    7-Day Access
                  </Text>
                  <Text className="text-muted text-sm">
                    Valid for 7 days from activation
                  </Text>
                </View>
              </View>
              <View className="bg-surface rounded-xl p-4 flex-row items-start gap-3">
                <Text className="text-2xl">🔒</Text>
                <View className="flex-1">
                  <Text className="text-foreground font-semibold">
                    Secure
                  </Text>
                  <Text className="text-muted text-sm">
                    Your data is protected and encrypted
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <View className="mt-auto">
            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [
                { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
              ]}
              className="bg-red-600 rounded-2xl py-4 px-6 border border-red-500"
            >
              <Text className="text-white text-center font-bold text-lg">
                🚪 Logout
              </Text>
            </Pressable>

            {/* Contact Info */}
            <View className="items-center mt-6">
              <Text className="text-muted text-sm mb-2">Need Help?</Text>
              <Text className="text-primary font-semibold">+905516453111</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
