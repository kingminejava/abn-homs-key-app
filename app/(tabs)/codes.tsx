import { ScrollView, Text, View, Pressable, FlatList, RefreshControl, Alert } from "react-native";
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-context";
import { getRemainingTime, formatDate } from "@/lib/code-utils";

export default function CodesScreen() {
  const { activeCodes, deleteCode, toggleFavorite, refreshCodes } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [timeUpdate, setTimeUpdate] = useState(0);

  // Update remaining time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUpdate((prev) => prev + 1);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshCodes();
    setRefreshing(false);
  };

  const handleDeleteCode = (codeId: string, codeValue: string) => {
    Alert.alert(
      "Delete Code",
      `Are you sure you want to delete code ${codeValue}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteCode(codeId);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleToggleFavorite = async (codeId: string) => {
    await toggleFavorite(codeId);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const renderCodeItem = ({ item }: { item: any }) => (
    <View className="bg-surface rounded-2xl p-4 mb-3 border border-border">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-foreground text-2xl font-bold font-mono">
          {item.code}
        </Text>
        <Pressable
          onPress={() => handleToggleFavorite(item.id)}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <Text className="text-2xl">{item.isFavorite ? "⭐" : "☆"}</Text>
        </Pressable>
      </View>

      <View className="mb-3 gap-1">
        <Text className="text-muted text-xs">
          Activated: {formatDate(item.createdAt)}
        </Text>
        <Text className="text-primary text-sm font-semibold">
          Remaining: {getRemainingTime(item.expiresAt)}
        </Text>
      </View>

      <Pressable
        onPress={() => handleDeleteCode(item.id, item.code)}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View className="bg-error/20 rounded-lg py-2 px-3 items-center">
          <Text className="text-error font-semibold">Delete</Text>
        </View>
      </Pressable>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">
            Active Codes
          </Text>
          <Text className="text-muted text-sm mt-1">
            {activeCodes.length} code{activeCodes.length !== 1 ? "s" : ""} active
          </Text>
        </View>

        {/* Codes List */}
        {activeCodes.length > 0 ? (
          <FlatList
            data={activeCodes}
            renderItem={renderCodeItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
            scrollEnabled={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#4a9eff"
              />
            }
          />
        ) : (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-4xl mb-4">🔒</Text>
            <Text className="text-foreground text-lg font-semibold mb-2">
              No Active Codes
            </Text>
            <Text className="text-muted text-center">
              Go to Home tab and enter a code to activate your access
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
