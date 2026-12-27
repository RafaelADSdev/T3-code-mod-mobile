import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";
import { T3_CODE_BRAND_MARK_SOURCE } from "../brandAssets";

export function preloadWelcomeArt(_scheme: "light" | "dark") {
  return Image.loadAsync(T3_CODE_BRAND_MARK_SOURCE);
}

export function WelcomeIntro({ children }: { children: ReactNode }) {
  return (
    <View className="w-full max-w-[432px] items-center gap-6 px-6">
      <Image
        source={T3_CODE_BRAND_MARK_SOURCE}
        style={{ width: 92, height: 92, borderRadius: 24 }}
      />
      {children}
    </View>
  );
}
