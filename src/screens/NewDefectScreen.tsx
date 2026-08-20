import { useState } from "react";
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
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FloorPlan } from "../components/FloorPlan";
import { Chip } from "../components/Badges";
import { SEVERITIES, TRADES } from "../lib/defects";
import { severityLabel, tradeLabel } from "../lib/format";
import { useActiveProject, useAppStore } from "../store/useAppStore";
import type { Severity, Trade } from "../types";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

export function NewDefectScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const createDefect = useAppStore((s) => s.createDefect);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [trade, setTrade] = useState<Trade>("finishes");
  const [severity, setSeverity] = useState<Severity>("major");
  const [floorId, setFloorId] = useState(project?.floors[0]?.id ?? "");
  const [unit, setUnit] = useState(project?.floors[0]?.units[0] ?? "");
  const [locationNote, setLocationNote] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [pin, setPin] = useState<{ x: number; y: number } | undefined>();
  const [photoUrl, setPhotoUrl] = useState<string>();

  const floor = project?.floors.find((f) => f.id === floorId) ?? project?.floors[0];

  if (!project) return null;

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
    setPhotoUrl(
      asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri,
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.lead}>
        Capture it while you are still looking at it.
      </Text>
      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Shower tray falls reverse to waste"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <Text style={styles.label}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="What you saw, measured, or tested."
        placeholderTextColor={colors.muted}
        style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]}
      />
      <Text style={styles.label}>Trade</Text>
      <View style={styles.chips}>
        {TRADES.map((t) => (
          <Chip key={t} label={tradeLabel(t)} active={trade === t} onPress={() => setTrade(t)} />
        ))}
      </View>
      <Text style={styles.label}>Severity</Text>
      <View style={styles.chips}>
        {SEVERITIES.map((s) => (
          <Chip
            key={s}
            label={severityLabel(s)}
            active={severity === s}
            onPress={() => setSeverity(s)}
          />
        ))}
      </View>
      <Text style={styles.label}>Floor</Text>
      <View style={styles.chips}>
        {project.floors.map((f) => (
          <Chip
            key={f.id}
            label={f.name}
            active={floorId === f.id}
            onPress={() => {
              setFloorId(f.id);
              setUnit(f.units[0] ?? "");
            }}
          />
        ))}
      </View>
      <Text style={styles.label}>Unit / area</Text>
      <View style={styles.chips}>
        {(floor?.units ?? []).map((u) => (
          <Chip key={u} label={u} active={unit === u} onPress={() => setUnit(u)} />
        ))}
      </View>
      <Text style={styles.label}>Location note</Text>
      <TextInput
        value={locationNote}
        onChangeText={setLocationNote}
        placeholder="Soffit above glazing, north wall…"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <Text style={styles.label}>Assign to</Text>
      <View style={styles.chips}>
        <Chip label="Unassigned" active={!assigneeId} onPress={() => setAssigneeId("")} />
        {people.map((p) => (
          <Chip
            key={p.id}
            label={p.name}
            active={assigneeId === p.id}
            onPress={() => setAssigneeId(p.id)}
          />
        ))}
      </View>
      <Text style={styles.label}>Due date (YYYY-MM-DD)</Text>
      <TextInput
        value={dueDate}
        onChangeText={setDueDate}
        placeholder="2026-08-28"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <Pressable style={styles.secondary} onPress={attachPhoto}>
        <Text style={styles.secondaryText}>Attach a photo</Text>
      </Pressable>
      {photoUrl ? <Image source={{ uri: photoUrl }} style={styles.photo} /> : null}

      {floor ? (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.hint}>
            Tap the floor plate to pin the location
            {pin ? ` · ${pin.x.toFixed(0)}, ${pin.y.toFixed(0)}` : ""}.
          </Text>
          <FloorPlan
            floor={floor}
            defects={
              pin
                ? [
                    {
                      id: "draft",
                      snagNumber: 0,
                      projectId: project.id,
                      title,
                      description,
                      trade,
                      severity,
                      status: "open",
                      floorId: floor.id,
                      unit,
                      locationNote,
                      pin,
                      assigneeId: null,
                      reporterId: "",
                      dueDate: null,
                      createdAt: "",
                      updatedAt: "",
                      photos: [],
                      activity: [],
                    },
                  ]
                : []
            }
            selectedId="draft"
            onPlace={(x, y) => setPin({ x, y })}
          />
        </View>
      ) : null}

      <Pressable
        style={styles.cta}
        onPress={() => {
          if (title.trim().length < 8) {
            Alert.alert("Title", "Give the snag a proper title — at least 8 characters.");
            return;
          }
          const created = createDefect({
            projectId: project.id,
            title,
            description,
            trade,
            severity,
            floorId: floor?.id ?? project.floors[0].id,
            unit,
            locationNote,
            pin,
            assigneeId: assigneeId || null,
            dueDate: dueDate ? new Date(dueDate).toISOString() : null,
            photoUrl,
          });
          navigation.replace("DefectDetail", { id: created.id });
        }}
      >
        <Text style={styles.ctaText}>Save to the book</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 48 },
  lead: { color: colors.stone, marginBottom: 12 },
  label: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  hint: { color: colors.muted, marginBottom: 8 },
  secondary: {
    marginTop: 14,
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    alignSelf: "flex-start",
    backgroundColor: colors.white,
  },
  secondaryText: { fontWeight: "600", color: colors.ink },
  photo: { height: 160, borderRadius: 12, marginTop: 10, backgroundColor: colors.paper2 },
  cta: {
    marginTop: 20,
    backgroundColor: colors.amber,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  ctaText: { fontWeight: "800", color: colors.ink, fontSize: 16 },
});
