import { useState } from "react";
import { View, Image, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { useSession } from "@/context/SessionProvider";
import { signInStyles } from "./SignIn.styles";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.55;

export const SignIn = () => {
  const { theme } = useTheme();
  const styles = signInStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    signInWithGoogle,
    signInWithApple,
    isLoading,
    error: sessionError,
  } = useSession();
  const [pending, setPending] = useState<"apple" | "google" | null>(null);

  const handleApple = async () => {
    setPending("apple");
    try {
      await signInWithApple();
    } finally {
      setPending(null);
    }
  };

  const handleGoogle = async () => {
    setPending("google");
    try {
      await signInWithGoogle();
    } finally {
      setPending(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.imageWrapper, { height: IMAGE_HEIGHT }]}>
        <Image
          source={require("../../assets/images/yummy.png")}
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", theme.colors.background.primary]}
          style={styles.gradient}
        />
        <View style={styles.hero}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
          />
          <Text variant="h1_extraBold" style={styles.wordmark}>
            Macro
          </Text>
          <Text variant="body16_medium" style={styles.tagline}>
            {t("signIn.tagline")}
          </Text>
        </View>
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 24 }]}>
        {sessionError ? (
          <Text variant="error" selectable>
            {t(sessionError as any)}
          </Text>
        ) : null}
        <Button
          variant="apple"
          onPress={handleApple}
          disabled={isLoading || pending !== null}
          loading={pending === "apple"}
        >
          {t("signIn.continueApple")}
        </Button>
        <Button
          variant="google"
          onPress={handleGoogle}
          disabled={isLoading || pending !== null}
          loading={pending === "google"}
        >
          {t("signIn.continueGoogle")}
        </Button>
        <Text variant="body12_medium" style={styles.legal}>
          {t("signIn.legal")}
        </Text>
      </View>
    </View>
  );
};
