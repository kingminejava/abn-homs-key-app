import { ScrollView, Text, View, TextInput, Pressable, FlatList, Alert, Share } from "react-native";
import { useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useAdmin } from "@/lib/admin-context";
import { formatDate } from "@/lib/code-utils";

export default function AdminScreen() {
  const { generatedCodes, generateCodes, deleteGeneratedCode, loadGeneratedCodes } = useAdmin();
  const [quantity, setQuantity] = useState("10");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadGeneratedCodes();
  }, []);

  const handleGenerateCodes = async () => {
    const count = parseInt(quantity, 10);

    if (isNaN(count) || count < 1 || count > 100) {
      Alert.alert("Invalid Input", "Please enter a number between 1 and 100");
      return;
    }

    setIsGenerating(true);
    try {
      await generateCodes(count);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", `Generated ${count} codes successfully!`);
      setQuantity("10");
    } catch (error) {
      Alert.alert("Error", "Failed to generate codes");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await Clipboard.setStringAsync(code);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Copied", `Code ${code} copied to clipboard!`);
    } catch (error) {
      Alert.alert("Error", "Failed to copy code");
    }
  };

  const handleCopyAllCodes = async () => {
    if (generatedCodes.length === 0) {
      Alert.alert("No Codes", "Generate codes first");
      return;
    }

    try {
      const codesText = generatedCodes.map((c) => c.code).join("\n");
      await Clipboard.setStringAsync(codesText);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Copied", `All ${generatedCodes.length} codes copied!`);
    } catch (error) {
      Alert.alert("Error", "Failed to copy codes");
    }
  };

  const handleShareCodes = async () => {
    if (generatedCodes.length === 0) {
      Alert.alert("No Codes", "Generate codes first");
      return;
    }

    try {
      const codesText = generatedCodes
        .map((c) => `${c.code} (Generated: ${formatDate(c.generatedAt)})`)
        .join("\n");

      await Share.share({
        message: `ABN.HOMS Activation Codes:\n\n${codesText}`,
        title: "Activation Codes",
      });
    } catch (error) {
      console.error("Error sharing codes:", error);
    }
  };

  const handleDeleteCode = (code: string) => {
    Alert.alert(
      "Delete Code",
      `Are you sure you want to delete code ${code}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteGeneratedCode(code);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const renderCodeItem = ({ item }: { item: any }) => (
    <View className="bg-surface rounded-2xl p-4 mb-3 border border-border flex-row items-center justify-between">
      <View className="flex-1">
        <Text className="text-foreground text-xl font-bold font-mono mb-1">
          {item.code}
        </Text>
        <Text className="text-muted text-xs">
          {formatDate(item.generatedAt)}
        </Text>
      </View>

      <View className="flex-row gap-2">
        <Pressable
          onPress={() => handleCopyCode(item.code)}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <View className="bg-primary rounded-lg p-2">
            <Text className="text-background text-lg">📋</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => handleDeleteCode(item.code)}
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <View className="bg-error/20 rounded-lg p-2">
            <Text className="text-error text-lg">🗑</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 py-4 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">
            Code Generator
          </Text>
          <Text className="text-muted text-sm mt-1">
            {generatedCodes.length} code{generatedCodes.length !== 1 ? "s" : ""} generated
          </Text>
        </View>

        {/* Generation Section */}
        <View className="px-6 py-6">
          <Text className="text-foreground font-semibold mb-3">
            Generate Codes
          </Text>

          <View className="bg-surface rounded-2xl p-4 mb-4">
            <Text className="text-muted text-sm mb-2">Number of Codes</Text>
            <TextInput
              placeholder="10"
              placeholderTextColor="#a0a0a0"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              maxLength={3}
              className="text-white text-lg font-semibold"
            />
          </View>

          <Pressable
            onPress={handleGenerateCodes}
            disabled={isGenerating}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.85 : isGenerating ? 0.6 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <View className="bg-primary rounded-2xl py-4 px-6 items-center">
              <Text className="text-background font-bold text-lg">
                {isGenerating ? "Generating..." : "Generate Codes"}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Bulk Actions */}
        {generatedCodes.length > 0 && (
          <View className="px-6 pb-6">
            <Text className="text-foreground font-semibold mb-3">
              Bulk Actions
            </Text>

            <View className="gap-3">
              <Pressable
                onPress={handleCopyAllCodes}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.85 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <View className="bg-surface border border-primary rounded-2xl py-3 px-4 items-center flex-row justify-center gap-2">
                  <Text className="text-lg">📋</Text>
                  <Text className="text-foreground font-semibold">
                    Copy All Codes
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handleShareCodes}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.85 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <View className="bg-surface border border-primary rounded-2xl py-3 px-4 items-center flex-row justify-center gap-2">
                  <Text className="text-lg">📤</Text>
                  <Text className="text-foreground font-semibold">
                    Share Codes
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        )}

        {/* Generated Codes List */}
        {generatedCodes.length > 0 && (
          <View className="px-6 pb-24">
            <Text className="text-foreground font-semibold mb-3">
              Generated Codes
            </Text>

            <FlatList
              data={generatedCodes}
              renderItem={renderCodeItem}
              keyExtractor={(item) => item.code}
              scrollEnabled={false}
              nestedScrollEnabled={false}
            />
          </View>
        )}

        {/* Empty State */}
        {generatedCodes.length === 0 && (
          <View className="px-6 py-12 items-center">
            <Text className="text-4xl mb-4">🔑</Text>
            <Text className="text-foreground text-lg font-semibold mb-2">
              No Codes Generated
            </Text>
            <Text className="text-muted text-center">
              Use the form above to generate activation codes
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
