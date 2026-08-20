import { useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
  const units = floor.units;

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
        <View style={styles.grid}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={styles.room}>
              <Text style={styles.roomLabel}>
                {i === 4 ? "Core" : i === 5 ? "Stair" : (units[i] ?? "—")}
              </Text>
            </View>
          ))}
        </View>
        {pins.map((defect) => (
          <Pressable
            key={defect.id}
            onPress={() => onSelect?.(defect.id)}
            style={[
              styles.pin,
              {
                left: `${defect.pin!.x}%`,
                top: `${defect.pin!.y}%`,
                backgroundColor: fill[defect.severity],
                transform: [{ scale: selectedId === defect.id ? 1.25 : 1 }],
              },
            ]}
          />
        ))}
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
  canvas: { height: 220, backgroundColor: "#efe8d6" },
  grid: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 8,
    gap: 6,
  },
  room: {
    width: "31%",
    height: "46%",
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: "#f7f1e3",
    alignItems: "center",
    justifyContent: "center",
  },
  roomLabel: { fontSize: 11, color: colors.muted },
  pin: {
    position: "absolute",
    width: 14,
    height: 14,
    marginLeft: -7,
    marginTop: -7,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  hint: { padding: 8, fontSize: 11, color: colors.muted },
});
