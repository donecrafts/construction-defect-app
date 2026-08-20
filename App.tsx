import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LoginScreen } from "./src/screens/LoginScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { DefectsScreen } from "./src/screens/DefectsScreen";
import { DefectDetailScreen } from "./src/screens/DefectDetailScreen";
import { NewDefectScreen } from "./src/screens/NewDefectScreen";
import { ProjectsScreen } from "./src/screens/ProjectsScreen";
import { ReportsScreen } from "./src/screens/ReportsScreen";
import { TeamScreen } from "./src/screens/TeamScreen";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "./src/store/useAppStore";
import type { MainTabParamList, RootStackParamList } from "./src/navigation/types";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.paper,
    card: colors.ink,
    text: colors.paper,
    border: "#292524",
    primary: colors.amber,
  },
};

function MainTabs() {
  const project = useActiveProject();
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.ink },
        headerTintColor: colors.paper,
        headerTitleStyle: { fontWeight: "700" },
        tabBarStyle: { backgroundColor: colors.ink, borderTopColor: "#292524" },
        tabBarActiveTintColor: colors.amberSoft,
        tabBarInactiveTintColor: "#a8a29e",
      }}
    >
      <Tabs.Screen
        name="Board"
        component={DashboardScreen}
        options={{
          title: project?.code ?? "Board",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="speedometer-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Snags"
        component={DefectsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Projects"
        component={ProjectsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Punch"
        component={ReportsScreen}
        options={{
          title: "Punch list",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Trades"
        component={TeamScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs.Navigator>
  );
}

export default function App() {
  const user = useCurrentUser();
  const [ready, setReady] = useState(useAppStore.persist.hasHydrated());

  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), 1200);
    const unsub = useAppStore.persist.onFinishHydration(() => {
      clearTimeout(timeout);
      setReady(true);
    });
    if (useAppStore.persist.hasHydrated()) {
      clearTimeout(timeout);
      setReady(true);
    }
    return () => {
      clearTimeout(timeout);
      unsub();
    };
  }, []);

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.amber} />
        <Text style={styles.bootText}>Opening the defect book…</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.ink },
            headerTintColor: colors.paper,
            contentStyle: { backgroundColor: colors.paper },
          }}
        >
          {user ? (
            <>
              <Stack.Screen
                name="Main"
                component={MainTabs}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="DefectDetail"
                component={DefectDetailScreen}
                options={{ title: "Snag" }}
              />
              <Stack.Screen
                name="NewDefect"
                component={NewDefectScreen}
                options={{ title: "Log a snag" }}
              />
            </>
          ) : (
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  bootText: { color: colors.paper },
});
