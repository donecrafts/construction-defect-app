import { useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Rect, Text as SvgText } from "react-native-svg";
import type { Defect, Floor } from "../types";
import { snagCode } from "../lib/defects";
import { colors } from "../theme";

const fill: Record<string, string> = {
  critical: "#b91c1c",
  major: "#ea580c",
  minor: "#d97706",
  observation: "#0369a1",
};

export function FloorPlan({
  floor,
  defects,
  selectedId,
  onSelect,
  onPlace,
}: {
  floor: Floor;
  defects: Defect[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  onPlace?: (x: number, y: number) => void;
}) {
  const [size, setSize] = useState({ w: 1, h: 1 });
  const pins = defects.filter((d) => d.floorId === floor.id && d.pin);

  function onLayout(e: LayoutChangeEvent) {
    setSize({
      w: e.nativeEvent.layout.width,
      h: e.nativeEvent.layout.height,
    });
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Floor plate · {floor.name}</Text>
        <Text style={styles.meta}>{pins.length} pinned</Text>
      </View>
      <Pressable
        onLayout={onLayout}
        onPress={(event) => {
          if (!onPlace) return;
          const x = (event.nativeEvent.locationX / size.w) * 100;
          const y = (event.nativeEvent.locationY / size.h) * 100;
          onPlace(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
        }}
        style={styles.canvas}
      >
        <Svg viewBox="0 0 100 72" width="100%" height="100%">
          <Rect width="100" height="72" fill="#efe8d6" />
          <G stroke={colors.ink} strokeWidth="0.6" fill="#f7f1e3">
            <Rect x="4" y="6" width="28" height="28" />
            <Rect x="36" y="6" width="28" height="28" />
            <Rect x="68" y="6" width="28" height="28" />
            <Rect x="4" y="40" width="28" height="26" />
            <Rect x="36" y="40" width="28" height="26" />
            <Rect x="68" y="40" width="28" height="26" />
          </G>
          <Rect x="32" y="30" width="36" height="12" fill="#e4d9c0" stroke={colors.ink} strokeWidth="0.5" />
          <SvgText x="50" y="37.5" textAnchor="middle" fontSize="3.2" fill="#57534e">
            CORRIDOR
          </SvgText>
          <SvgText x="18" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
            {floor.units[0] ?? "A"}
          </SvgText>
          <SvgText x="50" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
            {floor.units[1] ?? "B"}
          </SvgText>
          <SvgText x="82" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
            {floor.units[2] ?? "C"}
          </SvgText>
          {pins.map((defect) => (
            <Circle
              key={defect.id}
              cx={defect.pin!.x}
              cy={defect.pin!.y}
              r={selectedId === defect.id ? 3.4 : 2.6}
              fill={fill[defect.severity]}
              stroke={colors.ink}
              strokeWidth="0.4"
              onPress={() => onSelect?.(defect.id)}
            />
          ))}
        </Svg>
      </Pressable>
      {pins.length > 0 ? (
        <Text style={styles.hint}>
          {pins.map((d) => snagCode(d.snagNumber)).join(" · ")}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.paper2,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomColor: colors.rule,
    borderBottomWidth: 1,
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  meta: { fontSize: 12, color: colors.muted },
  canvas: { height: 220 },
  hint: {
    padding: 8,
    fontSize: 11,
    color: colors.muted,
  },
});
