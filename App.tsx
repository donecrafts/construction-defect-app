import { StyleSheet, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LoginScreen } from "./src/screens/LoginScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { DefectsScreen } from "./src/screens/DefectsScreen";
import { ProjectsScreen } from "./src/screens/ProjectsScreen";
import { ReportsScreen } from "./src/screens/ReportsScreen";
import { TeamScreen } from "./src/screens/TeamScreen";
import { useActiveProject, useCurrentUser } from "./src/store/useAppStore";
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
            <Ionicons name="grid-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Snags"
        component={DefectsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Projects"
        component={ProjectsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="business-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Punch"
        component={ReportsScreen}
        options={{
          title: "Punch list",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="reader-outline" color={color} size={size} />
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

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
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
                  getComponent={() =>
                    require("./src/screens/DefectDetailScreen").DefectDetailScreen
                  }
                  options={{ title: "Snag" }}
                />
                <Stack.Screen
                  name="NewDefect"
                  getComponent={() =>
                    require("./src/screens/NewDefectScreen").NewDefectScreen
                  }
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
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
});
