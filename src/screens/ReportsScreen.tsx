import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SeverityBadge, StatusBadge, TradeChip } from "../components/Badges";
import { snagCode, sortDefects, visibleDefects } from "../lib/defects";
import { formatDate } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";
import { colors } from "../theme";

export function ReportsScreen() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const rows = useMemo(
    () =>
      sortDefects(
        visibleDefects(
          all.filter((d) => d.projectId === project?.id),
          user,
        ),
      ),
    [all, project, user],
  );
  const open = rows.filter((d) => d.status !== "closed");

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>SiteLedger punch list</Text>
      <Text style={styles.h1}>{project?.name}</Text>
      <Text style={styles.meta}>
        {project?.code} · {project?.client} · {project?.address}
      </Text>
      <Text style={styles.meta}>
        {open.length} open items · prepared by {user.name} · {formatDate(new Date().toISOString())}
      </Text>
      {rows.map((defect) => {
        const owner = people.find((p) => p.id === defect.assigneeId);
        return (
          <View key={defect.id} style={styles.row}>
            <Text style={styles.ref}>{snagCode(defect.snagNumber)}</Text>
            <Text style={styles.title}>{defect.title}</Text>
            <Text style={styles.meta}>
              {defect.unit} · {defect.locationNote}
            </Text>
            <View style={styles.tags}>
              <TradeChip trade={defect.trade} />
              <SeverityBadge severity={defect.severity} />
              <StatusBadge status={defect.status} />
            </View>
            <Text style={styles.meta}>
              {owner?.name ?? "Unassigned"} · due {formatDate(defect.dueDate)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  kicker: { fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: colors.muted },
  h1: { marginTop: 4, fontSize: 24, fontWeight: "700", color: colors.ink },
  meta: { marginTop: 4, color: colors.muted, fontSize: 13 },
  row: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  ref: { fontSize: 12, letterSpacing: 1, color: colors.stone },
  title: { marginTop: 4, fontWeight: "600", fontSize: 16, color: colors.ink },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
});
