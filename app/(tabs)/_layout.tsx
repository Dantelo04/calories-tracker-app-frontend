import { useEffect, useState } from "react";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MacroTabBar } from "@/components/MacroTabBar/MacroTabBar";
import { CameraTour } from "@/components/CameraTour/CameraTour";

// Approximate height of the tab bar content + FAB above safe area.
// Used to position the CameraTour tooltip just above the camera FAB.
const TAB_BAR_BASE_HEIGHT = 72;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const [tourVisible, setTourVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("show_camera_tour").then((val) => {
      if (val === "1") {
        AsyncStorage.removeItem("show_camera_tour");
        setTourVisible(true);
      }
    });
  }, []);

  const tooltipBottom = TAB_BAR_BASE_HEIGHT + insets.bottom + 28 + 8;

  return (
    <>
      <Tabs
        tabBar={(props) => <MacroTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="history" />
        <Tabs.Screen name="streak" />
        <Tabs.Screen name="profile" />
      </Tabs>

      <CameraTour
        visible={tourVisible}
        bottomOffset={tooltipBottom}
        onDone={() => setTourVisible(false)}
      />
    </>
  );
}
