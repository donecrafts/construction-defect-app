export type Role = "site-manager" | "inspector" | "contractor";

export type Severity = "critical" | "major" | "minor" | "observation";

export type DefectStatus =
  | "open"
  | "assigned"
  | "in-progress"
  | "ready-for-inspection"
  | "closed"
  | "reopened";

export type Trade =
  | "structural"
  | "electrical"
  | "plumbing"
  | "hvac"
  | "waterproofing"
  | "finishes"
  | "carpentry"
  | "fire-safety"
  | "external";

export type ProjectStatus = "active" | "handover" | "complete";

export interface Person {
  id: string;
  name: string;
  role: Role;
  trade?: Trade;
  company: string;
  initials: string;
  email: string;
}

export interface Floor {
  id: string;
  name: string;
  level: number;
  units: string[];
}

export interface Project {
  id: string;
  name: string;
  code: string;
  client: string;
  address: string;
  status: ProjectStatus;
  startDate: string;
  targetHandover: string;
  floors: Floor[];
}

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  takenAt: string;
}

export type ActivityKind =
  | "created"
  | "status"
  | "comment"
  | "assignment"
  | "photo"
  | "due-date";

export interface Activity {
  id: string;
  at: string;
  actorId: string;
  kind: ActivityKind;
  message: string;
  from?: string;
  to?: string;
}

export interface Pin {
  x: number;
  y: number;
}

export interface Defect {
  id: string;
  snagNumber: number;
  projectId: string;
  title: string;
  description: string;
  trade: Trade;
  severity: Severity;
  status: DefectStatus;
  floorId: string;
  unit: string;
  locationNote: string;
  pin?: Pin;
  assigneeId: string | null;
  reporterId: string;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  photos: Photo[];
  activity: Activity[];
}

export interface DefectDraft {
  projectId: string;
  title: string;
  description: string;
  trade: Trade;
  severity: Severity;
  floorId: string;
  unit: string;
  locationNote: string;
  pin?: Pin;
  assigneeId: string | null;
  dueDate: string | null;
  photoUrl?: string;
}

export interface DefectFilters {
  query: string;
  statuses: DefectStatus[];
  severities: Severity[];
  trades: Trade[];
  assigneeId: string | "all" | "unassigned";
  overdueOnly: boolean;
}

export interface DashboardStats {
  openCount: number;
  overdueCount: number;
  readyCount: number;
  closedThisWeek: number;
  bySeverity: Record<Severity, number>;
  byTrade: { trade: Trade; open: number; closed: number }[];
  byStatus: Record<DefectStatus, number>;
}
