import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DefectStatus, Severity, Trade } from "../types";
import { severityLabel, statusLabel, tradeLabel } from "../lib/format";
import { colors, severityColor, statusColor } from "../theme";

export function Pill({
  label,
  bg,
  fg,
}: {
  label: string;
  bg: string;
  fg: string;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const tone = severityColor[severity];
  return <Pill label={severityLabel(severity)} bg={tone.bg} fg={tone.fg} />;
}

export function StatusBadge({ status }: { status: DefectStatus }) {
  const tone = statusColor[status];
  return <Pill label={statusLabel(status)} bg={tone.bg} fg={tone.fg} />;
}

export function TradeChip({ trade }: { trade: Trade }) {
  return (
    <View style={styles.trade}>
      <Text style={styles.tradeText}>{tradeLabel(trade)}</Text>
    </View>
  );
}

export function Avatar({ initials }: { initials: string }) {
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipOn]}
    >
      <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  trade: {
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: colors.white,
  },
  tradeText: {
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.stone,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.amberSoft,
    fontSize: 11,
    fontWeight: "700",
  },
  chip: {
    backgroundColor: colors.paper2,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipOn: {
    backgroundColor: colors.ink,
  },
  chipText: {
    fontSize: 12,
    color: colors.stone,
  },
  chipTextOn: {
    color: colors.paper,
  },
});
