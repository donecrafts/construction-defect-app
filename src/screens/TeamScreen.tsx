import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar } from "../components/Badges";
import { visibleDefects } from "../lib/defects";
import { roleLabel, tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";
import { colors } from "../theme";

export function TeamScreen() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const defects = useAppStore((s) => s.defects).filter(
    (d) => d.projectId === project?.id,
  );
  const signOut = useAppStore((s) => s.signOut);
  const resetDemo = useAppStore((s) => s.resetDemo);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>Trades on this job</Text>
      {people.map((person) => {
        const mine = visibleDefects(defects, person).filter(
          (d) => d.assigneeId === person.id && d.status !== "closed",
        );
        return (
          <View key={person.id} style={styles.card}>
            <Avatar initials={person.initials} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                {person.name}
                {person.id === user.id ? "  ·  you" : ""}
              </Text>
              <Text style={styles.meta}>
                {roleLabel(person.role)}
                {person.trade ? ` · ${tradeLabel(person.trade)}` : ""} · {person.company}
              </Text>
              <Text style={styles.meta}>
                {mine.length} open assignment{mine.length === 1 ? "" : "s"}
              </Text>
            </View>
          </View>
        );
      })}
      <Pressable style={styles.btn} onPress={() => resetDemo()}>
        <Text style={styles.btnText}>Reset demo data</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.btnDark]} onPress={() => signOut()}>
        <Text style={[styles.btnText, { color: colors.paper }]}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  h1: { fontSize: 24, fontWeight: "700", marginBottom: 12, color: colors.ink },
  card: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  name: { fontWeight: "700", fontSize: 16, color: colors.ink },
  meta: { marginTop: 3, color: colors.muted, fontSize: 13 },
  btn: {
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.rule,
    padding: 12,
    alignItems: "center",
    backgroundColor: colors.white,
  },
  btnDark: { backgroundColor: colors.ink, borderColor: colors.ink },
  btnText: { fontWeight: "700", color: colors.ink },
});
