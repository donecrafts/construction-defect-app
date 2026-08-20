export const colors = {
  ink: "#1c1917",
  inkSoft: "#44403c",
  paper: "#f3efe4",
  paper2: "#e8e1d1",
  rule: "#d6cbb6",
  amber: "#d97706",
  amberSoft: "#fde68a",
  safety: "#c2410c",
  white: "#ffffff",
  stone: "#57534e",
  muted: "#78716c",
  red: "#b91c1c",
  redBg: "#fee2e2",
  green: "#047857",
  tealBg: "#ccfbf1",
  teal: "#115e59",
  orangeBg: "#ffedd5",
  orange: "#9a3412",
  amberBg: "#fef3c7",
  amberInk: "#78350f",
  skyBg: "#e0f2fe",
  sky: "#0c4a6e",
  roseBg: "#ffe4e6",
  rose: "#9f1239",
  emerald: "#047857",
};

export const severityColor: Record<string, { bg: string; fg: string }> = {
  critical: { bg: "#b91c1c", fg: "#fff" },
  major: { bg: "#ea580c", fg: "#fff" },
  minor: { bg: "#fde68a", fg: "#78350f" },
  observation: { bg: "#e0f2fe", fg: "#0c4a6e" },
};

export const statusColor: Record<string, { bg: string; fg: string }> = {
  open: { bg: "#e7e5e4", fg: "#292524" },
  assigned: { bg: "#fef3c7", fg: "#78350f" },
  "in-progress": { bg: "#ffedd5", fg: "#9a3412" },
  "ready-for-inspection": { bg: "#ccfbf1", fg: "#115e59" },
  closed: { bg: "#047857", fg: "#fff" },
  reopened: { bg: "#ffe4e6", fg: "#9f1239" },
};
