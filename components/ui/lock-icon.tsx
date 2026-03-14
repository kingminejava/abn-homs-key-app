import { View } from "react-native";

export function LockIcon({ size = 24 }: { size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: size * 0.6,
          height: size * 0.7,
          borderRadius: size * 0.1,
          borderWidth: 2,
          borderColor: "#4a9eff",
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: size * 0.1,
        }}
      >
        <View
          style={{
            width: size * 0.2,
            height: size * 0.2,
            borderRadius: size * 0.05,
            backgroundColor: "#4a9eff",
          }}
        />
      </View>
      <View
        style={{
          position: "absolute",
          top: size * 0.15,
          width: size * 0.35,
          height: size * 0.35,
          borderRadius: size * 0.175,
          borderWidth: 2,
          borderColor: "#4a9eff",
        }}
      />
    </View>
  );
}
