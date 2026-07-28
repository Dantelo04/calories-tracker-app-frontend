import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: "#0E0F12" },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
