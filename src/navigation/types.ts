export type RootStackParamList = {
  Login: undefined;
  Main: { screen?: "Board" | "Snags" | "Projects" | "Punch" | "Trades" } | undefined;
  DefectDetail: { id: string };
  NewDefect: undefined;
};

export type MainTabParamList = {
  Board: undefined;
  Snags: undefined;
  Projects: undefined;
  Punch: undefined;
  Trades: undefined;
};
