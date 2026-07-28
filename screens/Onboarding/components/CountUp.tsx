import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { Text } from "@/components/Text/Text";
import type { TextStyle, StyleProp } from "react-native";

interface Props {
  value: number;
  duration?: number;
  delay?: number;
  variant?: React.ComponentProps<typeof Text>["variant"];
  style?: StyleProp<TextStyle>;
  suffix?: string;
}

// Smoothly counts from 0 to `value` on mount. JS-driven (rAF) so it works
// reliably with the standard <Text>. Respects reduced motion.
export function CountUp({
  value,
  duration = 900,
  delay = 0,
  variant = "display_800",
  style,
  suffix,
}: Props) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    let start: number | null = null;
    const timer = setTimeout(() => {
      const tick = (ts: number) => {
        if (start === null) start = ts;
        const t = Math.min(1, (ts - start) / duration);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(value * eased));
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(timer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration, delay, reduced]);

  return (
    <Text variant={variant} style={style}>
      {display.toLocaleString()}
      {suffix ?? ""}
    </Text>
  );
}
