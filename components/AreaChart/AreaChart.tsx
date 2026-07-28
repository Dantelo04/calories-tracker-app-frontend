import { useState } from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Stop,
  Line,
  Circle,
} from "react-native-svg";
import { useTheme } from "@/context/ThemeContext";

interface AreaChartProps {
  /** One value per day, oldest → newest. Unlogged days should be null. */
  data: (number | null)[];
  /** Optional horizontal reference line (e.g. the calorie target). */
  target?: number;
  color?: string;
  height?: number;
}

const VB_W = 320; // viewBox width — line is non-scaling so this is just resolution
const PAD_Y = 10; // vertical breathing room so peaks/troughs aren't clipped
const PAD_X = 4; // horizontal inset so edge marker dots aren't clipped

/**
 * Lightweight area + line chart over react-native-svg. Renders at a fixed
 * viewBox and stretches to the parent width; the stroke uses non-scaling so it
 * stays crisp regardless of how wide the card is. Null entries (unlogged days)
 * are bridged so the line stays continuous instead of diving to zero.
 */
export const AreaChart = ({
  data,
  target,
  color,
  height = 96,
}: AreaChartProps) => {
  const { theme } = useTheme();
  const stroke = color ?? theme.colors.accent.volt;
  const [w, setW] = useState(0);

  // Indices that actually have a value, in order. Used both to bridge gaps and
  // to place the marker dots only on logged days.
  const present = data
    .map((v, i) => (v == null ? -1 : i))
    .filter((i) => i >= 0);

  if (present.length === 0) {
    return <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} />;
  }

  // Scale to the data's own range (not a forced zero baseline) so day-to-day
  // variation stays legible; the target line is folded in so it never clips.
  const values = present.map((i) => data[i] as number);
  const lo = Math.min(target ?? Infinity, ...values);
  const hi = Math.max(target ?? -Infinity, ...values);
  // Pad the range 8% each side so the line/target don't sit flush on an edge.
  const pad = (hi - lo) * 0.08 || 1;
  const min = lo - pad;
  const max = hi + pad;
  const span = max - min || 1;
  const innerH = height - PAD_Y * 2;

  const n = data.length;
  const innerW = VB_W - PAD_X * 2;
  const x = (i: number) =>
    n === 1 ? VB_W / 2 : PAD_X + (i / (n - 1)) * innerW;
  const y = (v: number) => PAD_Y + innerH - ((v - min) / span) * innerH;

  // Line across logged points only (bridges gaps), in viewBox space.
  const pts = present.map((i) => ({ x: x(i), y: y(data[i] as number) }));
  const line = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;

  const targetY = target != null ? y(target) : null;

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <Svg width={w} height={height} viewBox={`0 0 ${VB_W} ${height}`}>
          <Defs>
            <LinearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={stroke} stopOpacity={0.28} />
              <Stop offset="1" stopColor={stroke} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {targetY != null && (
            <Line
              x1={0}
              y1={targetY}
              x2={VB_W}
              y2={targetY}
              stroke={theme.colors.text.tertiary}
              strokeWidth={1}
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          )}

          <Path d={area} fill="url(#areaFill)" />
          <Path
            d={line}
            fill="none"
            stroke={stroke}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          {/* dot on the most recent logged day */}
          <Circle
            cx={pts[pts.length - 1].x}
            cy={pts[pts.length - 1].y}
            r={3}
            fill={stroke}
          />
        </Svg>
      )}
    </View>
  );
};
