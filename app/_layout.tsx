import { ReportsProvider } from "@/src/context/ReportsContext";
import { Stack, useRouter } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../src/context/AuthContext";
import * as Linking from "expo-linking";
import { useEffect } from "react";

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ReportsProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#F2F2F7" },
            }}
          />
        </ReportsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
