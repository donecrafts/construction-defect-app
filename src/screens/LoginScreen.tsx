import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { people } from "../data/seed";
import { roleLabel } from "../lib/format";
import { useAppStore } from "../store/useAppStore";
import { Avatar } from "../components/Badges";
import { colors } from "../theme";

export function LoginScreen() {
  const signIn = useAppStore((s) => s.signIn);

  return (
    <View style={styles.root}>
      <ImageBackground
        source={{
          uri: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80",
        }}
        style={styles.hero}
        imageStyle={{ opacity: 0.45 }}
      >
        <SafeAreaView style={styles.heroSafe}>
          <Text style={styles.brand}>SiteLedger</Text>
          <Text style={styles.headline}>
            Every snag, from first photo to signed-off handover.
          </Text>
        </SafeAreaView>
      </ImageBackground>
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={styles.lead}>
          Pick a role. This demo stays on your phone — open it in Expo Go.
        </Text>
        {people.map((person) => (
          <Pressable
            key={person.id}
            style={styles.row}
            onPress={() => signIn(person.id)}
          >
            <Avatar initials={person.initials} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{person.name}</Text>
              <Text style={styles.role}>
                {roleLabel(person.role)} · {person.company}
              </Text>
            </View>
            <Text style={styles.enter}>Enter</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  hero: { minHeight: 220, justifyContent: "flex-end" },
  heroSafe: { padding: 20, paddingBottom: 24 },
  brand: {
    color: colors.amber,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontSize: 11,
    fontWeight: "700",
  },
  headline: {
    marginTop: 10,
    color: colors.paper,
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
  },
  list: { padding: 16, paddingBottom: 40, gap: 10 },
  lead: { color: "#a8a29e", marginBottom: 8, fontSize: 14, lineHeight: 20 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#292524",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#44403c",
  },
  name: { color: colors.paper, fontWeight: "600", fontSize: 16 },
  role: { color: "#a8a29e", fontSize: 13, marginTop: 2 },
  enter: {
    color: colors.amber,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    fontWeight: "700",
  },
});
