import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { FloorPlan } from "../components/FloorPlan";
import { Avatar, SeverityBadge, StatusBadge, TradeChip } from "../components/Badges";
import { allowedTransitions, isOverdue, snagCode } from "../lib/defects";
import { formatDate, formatDateTime, relativeDay, statusLabel } from "../lib/format";
import { useAppStore, useCurrentUser } from "../store/useAppStore";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

export function DefectDetailScreen() {
  const navigation = useNavigation();
  const { id } = useRoute<RouteProp<RootStackParamList, "DefectDetail">>().params;
  const user = useCurrentUser()!;
  const defects = useAppStore((s) => s.defects);
  const people = useAppStore((s) => s.people);
  const projects = useAppStore((s) => s.projects);
  const updateStatus = useAppStore((s) => s.updateStatus);
  const assignDefect = useAppStore((s) => s.assignDefect);
  const addComment = useAppStore((s) => s.addComment);
  const addPhoto = useAppStore((s) => s.addPhoto);
  const setPin = useAppStore((s) => s.setPin);
  const [comment, setComment] = useState("");

  const defect = defects.find((d) => d.id === id);
  const project = projects.find((p) => p.id === defect?.projectId);
  const floor = project?.floors.find((f) => f.id === defect?.floorId);
  const personById = useMemo(
    () => Object.fromEntries(people.map((p) => [p.id, p])),
    [people],
  );

  if (!defect || !project) {
    return (
      <View style={styles.center}>
        <Text>That snag is not on the book.</Text>
      </View>
    );
  }

  const overdue = isOverdue(defect);

  async function attachPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Photos", "Allow photo access to attach evidence.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const url = asset.base64
      ? `data:image/jpeg;base64,${asset.base64}`
      : asset.uri;
    addPhoto(id, url, asset.fileName ?? "Site photo");
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>
        {snagCode(defect.snagNumber)} · {project.code} · {defect.unit}
      </Text>
      <Text style={styles.title}>{defect.title}</Text>
      <View style={styles.tags}>
        <SeverityBadge severity={defect.severity} />
        <StatusBadge status={defect.status} />
        <TradeChip trade={defect.trade} />
        {overdue ? (
          <View style={styles.overdue}>
            <Text style={styles.overdueText}>
              Overdue {defect.dueDate ? relativeDay(defect.dueDate) : ""}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.body}>{defect.description}</Text>
      <Text style={styles.meta}>
        {floor?.name} · {defect.locationNote}
      </Text>
      <Text style={styles.meta}>Due {formatDate(defect.dueDate)}</Text>

      <Text style={styles.h2}>Workflow</Text>
      <View style={styles.tags}>
        {allowedTransitions(defect.status).map((status) => (
          <Pressable
            key={status}
            style={styles.action}
            onPress={() => updateStatus(defect.id, status)}
          >
            <Text>{statusLabel(status)}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.group}>Assignee</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tags}>
        <ChipButton
          label="Unassigned"
          active={!defect.assigneeId}
          onPress={() => assignDefect(defect.id, null)}
        />
        {people.map((p) => (
          <ChipButton
            key={p.id}
            label={p.name}
            active={defect.assigneeId === p.id}
            onPress={() => assignDefect(defect.id, p.id)}
          />
        ))}
      </ScrollView>

      {floor ? (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.hint}>Tap the plate to move the pin.</Text>
          <FloorPlan
            floor={floor}
            defects={[defect]}
            selectedId={defect.id}
            onPlace={(x, y) => setPin(defect.id, x, y)}
          />
        </View>
      ) : null}

      <Text style={styles.h2}>Evidence</Text>
      {defect.photos.map((photo) => (
        <View key={photo.id} style={styles.photoWrap}>
          <Image source={{ uri: photo.url }} style={styles.photo} />
          <Text style={styles.meta}>
            {photo.caption ?? "Site photo"} · {formatDateTime(photo.takenAt)}
          </Text>
        </View>
      ))}
      <Pressable style={styles.cta} onPress={attachPhoto}>
        <Text style={styles.ctaText}>Attach a photo</Text>
      </Pressable>

      <Text style={styles.h2}>Site notes</Text>
      <View style={styles.commentRow}>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder={`Note as ${user.name}…`}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <Pressable
          style={styles.cta}
          onPress={() => {
            addComment(defect.id, comment);
            setComment("");
          }}
        >
          <Text style={styles.ctaText}>Post</Text>
        </Pressable>
      </View>
      {defect.activity.map((item) => {
        const actor = personById[item.actorId];
        return (
          <View key={item.id} style={styles.activity}>
            <Avatar initials={actor?.initials ?? "?"} />
            <View style={{ flex: 1 }}>
              <Text style={styles.actName}>
                {actor?.name ?? "Unknown"}{" "}
                <Text style={styles.actMsg}>{item.message}</Text>
              </Text>
              <Text style={styles.meta}>
                {formatDateTime(item.at)} · {item.kind}
              </Text>
            </View>
          </View>
        );
      })}
      <Pressable onPress={() => navigation.goBack()} style={{ marginTop: 12 }}>
        <Text style={styles.link}>Back</Text>
      </Pressable>
    </ScrollView>
  );
}

function ChipButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 48 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  kicker: { fontSize: 11, letterSpacing: 1.4, color: colors.muted, textTransform: "uppercase" },
  title: { marginTop: 6, fontSize: 26, fontWeight: "700", color: colors.ink },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  overdue: { backgroundColor: colors.redBg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  overdueText: { color: colors.red, fontSize: 11, fontWeight: "700" },
  body: { marginTop: 16, fontSize: 16, lineHeight: 24, color: colors.inkSoft },
  meta: { marginTop: 6, color: colors.muted, fontSize: 13 },
  h2: { marginTop: 22, marginBottom: 8, fontSize: 18, fontWeight: "700" },
  action: {
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  group: { marginTop: 12, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: colors.muted },
  hint: { marginBottom: 8, color: colors.muted, fontSize: 13 },
  photoWrap: { marginBottom: 10 },
  photo: { width: "100%", height: 180, borderRadius: 12, backgroundColor: colors.paper2 },
  cta: { backgroundColor: colors.ink, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, alignSelf: "flex-start", marginTop: 8 },
  ctaText: { color: colors.paper, fontWeight: "700" },
  commentRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.ink,
  },
  activity: { flexDirection: "row", gap: 10, marginTop: 14 },
  actName: { fontWeight: "600", color: colors.ink },
  actMsg: { fontWeight: "400", color: colors.stone },
  link: { color: colors.safety, fontWeight: "600" },
  chip: { backgroundColor: colors.paper2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  chipOn: { backgroundColor: colors.ink },
  chipText: { color: colors.stone, fontSize: 13 },
  chipTextOn: { color: colors.paper },
});
