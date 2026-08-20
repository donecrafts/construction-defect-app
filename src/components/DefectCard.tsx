import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Defect, Person } from "../types";
import { isOverdue, snagCode } from "../lib/defects";
import { formatDate, relativeDay } from "../lib/format";
import { colors } from "../theme";
import { SeverityBadge, StatusBadge, TradeChip } from "./Badges";

export function DefectCard({
  defect,
  people,
  onPress,
}: {
  defect: Defect;
  people: Person[];
  onPress: () => void;
}) {
  const assignee = people.find((p) => p.id === defect.assigneeId);
  const overdue = isOverdue(defect);

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.meta}>
          {snagCode(defect.snagNumber)}  /  {defect.unit}
        </Text>
        <SeverityBadge severity={defect.severity} />
      </View>
      <Text style={styles.title}>{defect.title}</Text>
      <View style={styles.tags}>
        <StatusBadge status={defect.status} />
        <TradeChip trade={defect.trade} />
        {overdue ? (
          <View style={styles.overdue}>
            <Text style={styles.overdueText}>Overdue</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.row}>
        <Text style={styles.foot}>{assignee ? assignee.name : "Unassigned"}</Text>
        <Text style={styles.foot}>
          Due {defect.dueDate ? `${formatDate(defect.dueDate)} · ${relativeDay(defect.dueDate)}` : "—"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  meta: {
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.muted,
    fontVariant: ["tabular-nums"],
  },
  title: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  overdue: {
    backgroundColor: colors.redBg,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  overdueText: {
    color: colors.red,
    fontSize: 11,
    fontWeight: "700",
  },
  foot: {
    marginTop: 12,
    fontSize: 12,
    color: colors.muted,
    flexShrink: 1,
  },
});
