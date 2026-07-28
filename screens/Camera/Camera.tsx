import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import * as Haptics from "expo-haptics";
import * as StoreReview from "expo-store-review";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "@/context/ThemeContext";
import { useLogDraft } from "@/context/LogDraftContext";
import { estimatePhoto } from "@/lib/api";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { SegmentedControl } from "@/components/SegmentedControl/SegmentedControl";
import { usePostHog } from "posthog-react-native";
import { cameraStyles } from "./Camera.styles";

const MODES = ["Photo", "Barcode"];

// i18n keys for the tappable note suggestions shown on the preview.
const NOTE_CHIPS = [
  "camera.chipOil",
  "camera.chipLargePortion",
  "camera.chipSmallPortion",
  "camera.chipNoSauce",
  "camera.chipHomemade",
] as const;

// The photo waiting for review before it's sent to the vision endpoint.
type Pending = { base64: string; uri?: string | null };

// Cap the longest edge before upload. Full-res camera frames are ~1.5-2MB,
// which balloon to ~2.1MB of base64 JSON — slow to upload on cellular and the
// main cause of mid-upload "request aborted" errors. ~1024px is plenty for the
// vision model and shrinks the payload to ~150-400KB (also fewer image tokens).
const MAX_EDGE = 1024;

// Resize + recompress a captured/picked image from its uri and return base64.
// Done before the preview so the upload (and the preview Image) use the small one.
async function prepareImage(
  uri: string
): Promise<{ base64: string; uri: string } | null> {
  try {
    const image = await ImageManipulator.manipulate(uri)
      .resize({ width: MAX_EDGE })
      .renderAsync();
    const result = await image.saveAsync({
      base64: true,
      compress: 0.5,
      format: SaveFormat.JPEG,
    });
    if (!result.base64) return null;
    return { base64: result.base64, uri: result.uri };
  } catch {
    return null;
  }
}

export const CameraCapture = () => {
  const { theme } = useTheme();
  const styles = cameraStyles(theme);
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { setDraft } = useLogDraft();
  const posthog = usePostHog();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState("Photo");
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [flash, setFlash] = useState<"off" | "on" | "auto">("off");
  const [analyzing, setAnalyzing] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [notes, setNotes] = useState("");
  const cameraRef = useRef<CameraView>(null);
  const scannedRef = useRef(false);

  // Append a suggestion chip to the notes, comma-separated, skip dupes.
  const addChip = (label: string) => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setNotes((prev) => {
      const parts = prev
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.some((p) => p.toLowerCase() === label.toLowerCase())) return prev;
      return [...parts, label].join(", ");
    });
  };

  const discardPreview = () => {
    setPending(null);
    setNotes("");
  };

  // Cycle the capture flash: off → on → auto → off.
  const cycleFlash = () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setFlash((f) => (f === "off" ? "on" : f === "on" ? "auto" : "off"));
  };

  const shutterScale = useSharedValue(1);
  const shutterAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  const close = () => router.back();

  // Run the reviewed photo through the vision endpoint, then open the estimate.
  // The notes (if any) are passed as the hint that anchors the AI's estimate.
  // `uri` is the local file kept for the preview + the upload at log time.
  const analyze = async () => {
    if (analyzing || !pending) return;
    setAnalyzing(true);
    try {
      const hint = notes.trim() || undefined;
      const estimate = await estimatePhoto(pending.base64, hint, i18n.language);
      posthog.capture("photo_analyzed", {
        has_notes: !!hint,
        dish: estimate.dish,
        kcal: estimate.kcal,
        confidence: estimate.confidence,
      });
      setDraft(estimate, pending.uri ?? null);
      const isFirstScan = !(await AsyncStorage.getItem("@firstScanDone"));
      if (isFirstScan) {
        await AsyncStorage.setItem("@firstScanDone", "1");
        if (await StoreReview.isAvailableAsync()) {
          await StoreReview.requestReview();
        }
      }
      router.replace("/estimate");
    } catch {
      Alert.alert(t("camera.analysisFailed"), t("camera.analysisFailedBody"));
    } finally {
      setAnalyzing(false);
    }
  };

  // Capture / pick stop at the preview — analysis only fires once reviewed.
  const showPreview = (base64?: string | null, uri?: string | null, source?: "camera" | "library") => {
    if (!base64) {
      Alert.alert(t("camera.readError"), t("camera.tryAgain"));
      return;
    }
    posthog.capture("photo_captured", { source: source ?? "camera" });
    setNotes("");
    setPending({ base64, uri });
  };

  const capture = async () => {
    if (analyzing || pending) return;
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    const photo = await cameraRef.current?.takePictureAsync({ quality: 1 });
    if (!photo?.uri) {
      Alert.alert(t("camera.readError"), t("camera.tryAgain"));
      return;
    }
    const prepared = await prepareImage(photo.uri);
    showPreview(prepared?.base64, prepared?.uri, "camera");
  };

  const pickFromLibrary = async () => {
    if (analyzing || pending) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (result.canceled) return;
    const uri = result.assets[0]?.uri;
    if (!uri) {
      Alert.alert(t("camera.readError"), t("camera.tryAgain"));
      return;
    }
    const prepared = await prepareImage(uri);
    showPreview(prepared?.base64, prepared?.uri, "library");
  };

  const onBarcode = () => {
    if (scannedRef.current) return;
    scannedRef.current = true;
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    posthog.capture("barcode_scanned");
    router.replace("/packaged");
  };

  // Permission states
  if (!permission) {
    return <View style={styles.permission} />;
  }
  if (!permission.granted) {
    // iOS only surfaces the system prompt once. When it can still ask, the button
    // just continues into that prompt (neutral wording, per App Review 5.1.1(iv));
    // once permission is permanently denied, send the user to Settings instead.
    const canPrompt = permission.canAskAgain !== false;
    return (
      <View style={[styles.permission, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <Pressable
          style={[styles.closeBtn, { position: "absolute", top: insets.top + 8, left: 20 }]}
          onPress={close}
        >
          <Ionicons name="close" size={22} color={theme.colors.text.primary} />
        </Pressable>
        <Ionicons name="camera-outline" size={48} color={theme.colors.accent.volt} />
        <Text variant="h3_bold" style={{ textAlign: "center" }}>
          {t("camera.accessNeeded")}
        </Text>
        <Text variant="body14_medium" style={styles.permissionBody}>
          {t("camera.accessBody")}
        </Text>
        <Button onPress={canPrompt ? requestPermission : () => Linking.openSettings()}>
          {canPrompt ? t("camera.continue") : t("camera.openSettings")}
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        flash={flash}
        barcodeScannerSettings={
          mode === "Barcode"
            ? { barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128"] }
            : undefined
        }
        onBarcodeScanned={mode === "Barcode" ? onBarcode : undefined}
      />
      <View style={styles.scrim} pointerEvents="none" />

      <View style={[styles.overlay, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
        {/* top row */}
        <View style={styles.topRow}>
          <Pressable style={styles.closeBtn} onPress={close}>
            <Ionicons name="close" size={22} color="#fff" />
          </Pressable>
          {/* <View style={{ width: 180 }}>
            <SegmentedControl
              options={MODES}
              value={mode}
              onChange={setMode}
              overlay
              getLabel={(opt) => (opt === "Photo" ? t("camera.photo") : t("camera.barcode"))}
            />
          </View> */}
          {mode === "Photo" ? (
            <Pressable
              style={styles.flashBtn}
              onPress={cycleFlash}
              accessibilityLabel={`Flash ${flash}`}
            >
              <Ionicons
                name={flash === "off" ? "flash-off" : "flash"}
                size={20}
                color={flash === "off" ? "#fff" : theme.colors.accent.volt}
              />
              {flash === "auto" && (
                <View style={styles.flashAutoBadge}>
                  <Text variant="body12_bold" style={styles.flashAutoText}>
                    A
                  </Text>
                </View>
              )}
            </Pressable>
          ) : (
            <View style={{ width: 38 }} />
          )}
        </View>

        {/* center guide */}
        {mode === "Photo" ? (
          <View style={styles.center}>
            <View style={styles.hintPill}>
              <Ionicons name="restaurant-outline" size={15} color={theme.colors.accent.volt} />
              <Text variant="body14_medium" style={{ color: "#fff" }}>
                {t("camera.pointPlate")}
              </Text>
            </View>
            <View style={styles.focusFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <View style={{ height: 40 }} />
          </View>
        ) : (
          <View style={styles.center}>
            <View style={styles.scanBox}>
              <View style={styles.scanLine} />
            </View>
            <Text variant="body14_medium" style={styles.scanHint}>
              {t("camera.lineUpBarcode")}
            </Text>
          </View>
        )}

        {/* bottom controls */}
        {mode === "Photo" ? (
          <View style={styles.shutterRow}>
            <Pressable style={styles.sideBtn} onPress={pickFromLibrary}>
              <Ionicons name="images-outline" size={22} color="#fff" />
            </Pressable>
            <Animated.View style={shutterAnimStyle}>
              <Pressable
                style={styles.shutterOuter}
                onPressIn={() => {
                  shutterScale.value = withSpring(0.88, { damping: 15, stiffness: 300 });
                }}
                onPressOut={() => {
                  shutterScale.value = withSpring(1, { damping: 12, stiffness: 200 });
                }}
                onPress={capture}
              >
                <View style={styles.shutterInner} />
              </Pressable>
            </Animated.View>
            <Pressable
              style={styles.sideBtn}
              onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
            >
              <Ionicons name="camera-reverse-outline" size={22} color="#fff" />
            </Pressable>
          </View>
        ) : (
          <Pressable style={styles.labelCard} onPress={capture}>
            <Ionicons name="scan-outline" size={20} color={theme.colors.accent.volt} />
            <View style={{ flex: 1 }}>
              <Text variant="body14_bold" style={{ color: "#fff" }}>
                {t("camera.noBarcode")}
              </Text>
              <Text variant="body12_medium" style={{ color: "rgba(255,255,255,0.55)" }}>
                {t("camera.ocrReads")}
              </Text>
            </View>
          </Pressable>
        )}
      </View>

      {pending && (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={styles.previewRoot}
          pointerEvents="auto"
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={[
                styles.previewContent,
                { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.previewHeader}>
                <Pressable
                  style={styles.closeBtn}
                  onPress={discardPreview}
                  disabled={analyzing}
                >
                  <Ionicons name="arrow-back" size={22} color="#fff" />
                </Pressable>
                <Text variant="body16_bold" style={{ color: "#fff" }}>
                  {t("camera.previewTitle")}
                </Text>
                <View style={{ width: 38 }} />
              </View>

              <Image
                source={{ uri: pending.uri ?? `data:image/jpeg;base64,${pending.base64}` }}
                style={styles.previewImage}
                contentFit="cover"
                transition={120}
              />

              {/* <Text variant="body14_medium" style={styles.previewSubtitle}>
                {t("camera.previewSubtitle")}
              </Text> */}

              <View style={styles.notesCard}>
                <View style={styles.notesLabelRow}>
                  <Ionicons
                    name="sparkles"
                    size={15}
                    color={theme.colors.accent.volt}
                  />
                  <Text variant="body14_bold" style={{ color: "#fff" }}>
                    {t("camera.notesLabel")}
                  </Text>
                  <Text
                    variant="body12_medium"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    {t("camera.notesOptional")}
                  </Text>
                </View>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={t("camera.notesPlaceholder")}
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  style={styles.notesInput}
                  multiline
                  editable={!analyzing}
                  maxLength={300}
                />
              </View>

              <View style={styles.chipRow}>
                {NOTE_CHIPS.map((key) => {
                  const label = t(key);
                  return (
                    <Pressable
                      key={key}
                      style={styles.chip}
                      onPress={() => addChip(label)}
                      disabled={analyzing}
                    >
                      <Ionicons name="add" size={14} color={theme.colors.accent.volt} />
                      <Text variant="body12_medium" style={{ color: "#fff" }}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.previewActions}>
                <Pressable
                  style={styles.retakeBtn}
                  onPress={discardPreview}
                  disabled={analyzing}
                >
                  <Ionicons name="camera-reverse-outline" size={20} color="#fff" />
                  <Text variant="button_small" style={{ color: "#fff" }}>
                    {t("camera.retake")}
                  </Text>
                </Pressable>
                <Button onPress={analyze} loading={analyzing} style={{ flex: 1 }}>
                  {t("camera.analyze")}
                </Button>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Animated.View>
      )}

      {analyzing && (
        <View style={styles.analyzing} pointerEvents="auto">
          <ActivityIndicator size="large" color={theme.colors.accent.volt} />
          <Text variant="body16_bold" style={{ color: "#fff", marginTop: 14 }}>
            {t("camera.analyzing")}
          </Text>
        </View>
      )}
    </View>
  );
};
