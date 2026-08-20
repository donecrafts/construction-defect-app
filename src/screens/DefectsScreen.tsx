import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { DefectCard } from "../components/DefectCard";
import { Chip } from "../components/Badges";
import {
  emptyFilters,
  filterDefects,
  SEVERITIES,
  sortDefects,
  STATUSES,
  TRADES,
  visibleDefects,
} from "../lib/defects";
import { severityLabel, statusLabel, tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";
import type { DefectFilters } from "../types";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

export function DefectsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const [filters, setFilters] = useState<DefectFilters>(emptyFilters);

  const scoped = visibleDefects(
    all.filter((d) => d.projectId === project?.id),
    user,
  );
  const rows = useMemo(
    () => sortDefects(filterDefects(scoped, filters)),
    [scoped, filters],
  );

  function toggle<K extends "statuses" | "severities" | "trades">(
    key: K,
    value: DefectFilters[K][number],
  ) {
    setFilters((prev) => {
      const list = prev[key] as Array<typeof value>;
      const next = list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];
      return { ...prev, [key]: next };
    });
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.top}>
        <View>
          <Text style={styles.h1}>Snag register</Text>
          <Text style={styles.sub}>
            {rows.length} of {scoped.length} defects
          </Text>
        </View>
        <Pressable
          style={styles.cta}
          onPress={() => navigation.navigate("NewDefect")}
        >
          <Text style={styles.ctaText}>Log a snag</Text>
        </Pressable>
      </View>

      <TextInput
        value={filters.query}
        onChangeText={(query) => setFilters((f) => ({ ...f, query }))}
        placeholder="Search SNAG number, unit, trade…"
        placeholderTextColor={colors.muted}
        style={styles.search}
      />

      <Text style={styles.group}>Status</Text>
      <View style={styles.chips}>
        {STATUSES.map((s) => (
          <Chip
            key={s}
            label={statusLabel(s)}
            active={filters.statuses.includes(s)}
            onPress={() => toggle("statuses", s)}
          />
        ))}
      </View>
      <Text style={styles.group}>Severity</Text>
      <View style={styles.chips}>
        {SEVERITIES.map((s) => (
          <Chip
            key={s}
            label={severityLabel(s)}
            active={filters.severities.includes(s)}
            onPress={() => toggle("severities", s)}
          />
        ))}
      </View>
      <Text style={styles.group}>Trade</Text>
      <View style={styles.chips}>
        {TRADES.map((s) => (
          <Chip
            key={s}
            label={tradeLabel(s)}
            active={filters.trades.includes(s)}
            onPress={() => toggle("trades", s)}
          />
        ))}
      </View>
      <Pressable onPress={() => setFilters(emptyFilters)}>
        <Text style={styles.clear}>Clear filters</Text>
      </Pressable>

      {rows.map((defect) => (
        <DefectCard
          key={defect.id}
          defect={defect}
          people={people}
          onPress={() => navigation.navigate("DefectDetail", { id: defect.id })}
        />
      ))}
      {rows.length === 0 ? (
        <Text style={styles.empty}>Nothing matches those filters.</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 12 },
  h1: { fontSize: 24, fontWeight: "700", color: colors.ink },
  sub: { color: colors.muted, marginTop: 4 },
  cta: { backgroundColor: colors.ink, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  ctaText: { color: colors.paper, fontWeight: "700" },
  search: {
    marginTop: 14,
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
  },
  group: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  clear: { marginTop: 10, marginBottom: 14, color: colors.stone },
  empty: { textAlign: "center", color: colors.muted, marginTop: 24 },
});
