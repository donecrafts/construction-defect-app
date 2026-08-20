import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { FloorPlan } from "../components/FloorPlan";
import { DefectCard } from "../components/DefectCard";
import { computeStats, sortDefects, visibleDefects } from "../lib/defects";
import { tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";
import { colors } from "../theme";
import type { RootStackParamList } from "../navigation/types";

export function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const defects = visibleDefects(
    all.filter((d) => d.projectId === project?.id),
    user,
  );
  const stats = computeStats(defects);
  const urgent = sortDefects(defects).slice(0, 4);
  const floor = project?.floors.find((f) => f.level === 12) ?? project?.floors[0];
  const trades = stats.byTrade.filter((t) => t.open + t.closed > 0);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.grid}>
        <Stat label="Open snags" value={stats.openCount} />
        <Stat label="Overdue" value={stats.overdueCount} danger={stats.overdueCount > 0} />
        <Stat label="Ready for QA" value={stats.readyCount} />
        <Stat label="Closed this week" value={stats.closedThisWeek} />
      </View>

      <Text style={styles.h2}>Open load by trade</Text>
      {trades.map((t) => (
        <View key={t.trade} style={styles.barRow}>
          <Text style={styles.barLabel}>{tradeLabel(t.trade)}</Text>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.min(100, (t.open / Math.max(1, t.open + t.closed)) * 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.barCount}>{t.open}</Text>
        </View>
      ))}

      {floor ? (
        <View style={{ marginTop: 16 }}>
          <FloorPlan
            floor={floor}
            defects={defects}
            onSelect={(id) => navigation.navigate("DefectDetail", { id })}
          />
        </View>
      ) : null}

      <Text style={styles.h2}>Needs attention</Text>
      {urgent.map((defect) => (
        <DefectCard
          key={defect.id}
          defect={defect}
          people={people}
          onPress={() => navigation.navigate("DefectDetail", { id: defect.id })}
        />
      ))}
    </ScrollView>
  );
}

function Stat({
  label,
  value,
  danger,
}: {
  label: string;
  value: number;
  danger?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, danger && { color: colors.red }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  stat: {
    width: "47%",
    flexGrow: 1,
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  statLabel: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  statValue: { marginTop: 6, fontSize: 32, fontWeight: "700", color: colors.ink },
  h2: { marginTop: 20, marginBottom: 8, fontSize: 20, fontWeight: "700", color: colors.ink },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  barLabel: { width: 110, fontSize: 12, color: colors.stone },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.paper2,
    overflow: "hidden",
  },
  barFill: { height: 8, backgroundColor: colors.safety },
  barCount: { width: 24, textAlign: "right", fontSize: 12, color: colors.ink },
});
