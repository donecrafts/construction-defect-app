import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { computeStats, visibleDefects } from "../lib/defects";
import { formatDate, projectStatusLabel, relativeDay } from "../lib/format";
import { useAppStore, useCurrentUser } from "../store/useAppStore";
import { colors } from "../theme";

export function ProjectsScreen() {
  const user = useCurrentUser()!;
  const projects = useAppStore((s) => s.projects);
  const defects = useAppStore((s) => s.defects);
  const setActiveProject = useAppStore((s) => s.setActiveProject);
  const activeProjectId = useAppStore((s) => s.activeProjectId);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>Projects</Text>
      {projects.map((project) => {
        const stats = computeStats(
          visibleDefects(
            defects.filter((d) => d.projectId === project.id),
            user,
          ),
        );
        const active = project.id === activeProjectId;
        return (
          <View key={project.id} style={styles.card}>
            <Text style={styles.kicker}>
              {project.code} · {projectStatusLabel(project.status)}
            </Text>
            <Text style={styles.title}>{project.name}</Text>
            <Text style={styles.meta}>
              {project.client} · {project.address}
            </Text>
            <View style={styles.row}>
              <View>
                <Text style={styles.statLabel}>Open</Text>
                <Text style={styles.stat}>{stats.openCount}</Text>
              </View>
              <View>
                <Text style={styles.statLabel}>Overdue</Text>
                <Text style={styles.stat}>{stats.overdueCount}</Text>
              </View>
              <View>
                <Text style={styles.statLabel}>Handover</Text>
                <Text style={styles.due}>{formatDate(project.targetHandover)}</Text>
                <Text style={styles.meta}>{relativeDay(project.targetHandover)}</Text>
              </View>
            </View>
            <Pressable
              style={[styles.cta, active && styles.ctaOn]}
              onPress={() => setActiveProject(project.id)}
            >
              <Text style={[styles.ctaText, active && styles.ctaTextOn]}>
                {active ? "This is the active job" : "Open this job"}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  h1: { fontSize: 24, fontWeight: "700", marginBottom: 12, color: colors.ink },
  card: {
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  kicker: { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: colors.muted },
  title: { marginTop: 4, fontSize: 20, fontWeight: "700", color: colors.ink },
  meta: { marginTop: 4, color: colors.muted, fontSize: 13 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  statLabel: { color: colors.muted, fontSize: 12 },
  stat: { fontSize: 24, fontWeight: "700" },
  due: { fontWeight: "600" },
  cta: {
    marginTop: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: 10,
    alignItems: "center",
  },
  ctaOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  ctaText: { fontWeight: "700", color: colors.ink },
  ctaTextOn: { color: colors.paper },
});
