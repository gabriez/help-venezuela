export interface ReportEntry {
  id: string;
  targetType: "center" | "request";
  targetId: string;
  targetName: string;
  reason: string;
  reportedAt: string;
  status: "pending" | "resolved" | "dismissed";
}

export interface LogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  description: string;
}

export type AdminTab = "reports" | "centers" | "requests" | "history";
