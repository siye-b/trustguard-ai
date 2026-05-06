export type TimelineEvent = {
  id: string;
  time: string;
  type: "sim" | "device" | "location" | "risk" | "login" | "txn";
  title: string;
  description: string;
  severity: "info" | "warn" | "danger" | "success";
  riskDelta?: number;
};

export const timelineEvents: TimelineEvent[] = [
  {
    id: "1",
    time: "09:12",
    type: "login",
    title: "Login from Johannesburg",
    description: "Trusted device, verified subscriber",
    severity: "success",
    riskDelta: 4,
  },
  {
    id: "2",
    time: "10:45",
    type: "txn",
    title: "Wallet transfer reviewed",
    description: "Device and KYC context matched",
    severity: "info",
    riskDelta: 6,
  },
  {
    id: "3",
    time: "13:22",
    type: "device",
    title: "New device pairing",
    description: "iPhone 15, iOS 18.2, first seen",
    severity: "warn",
    riskDelta: 28,
  },
  {
    id: "4",
    time: "14:01",
    type: "location",
    title: "Location mismatch",
    description: "Network location outside expected radius",
    severity: "warn",
    riskDelta: 41,
  },
  {
    id: "5",
    time: "14:18",
    type: "sim",
    title: "SIM swap event",
    description: "Nokia NaC reports recent SIM change",
    severity: "danger",
    riskDelta: 78,
  },
  {
    id: "6",
    time: "14:20",
    type: "risk",
    title: "Withdrawal blocked",
    description: "High-value transfer rejected by TrustGuard",
    severity: "danger",
    riskDelta: 92,
  },
  {
    id: "7",
    time: "14:35",
    type: "risk",
    title: "Step-up verification sent",
    description: "Biometric plus wallet recovery challenge",
    severity: "warn",
    riskDelta: 64,
  },
  {
    id: "8",
    time: "15:02",
    type: "login",
    title: "Identity restored",
    description: "Owner re-verified after manual review",
    severity: "success",
    riskDelta: 18,
  },
];

export const liveActivity = [
  {
    id: "a1",
    user: "+278212xx3411",
    action: "Loan application",
    decision: "approve" as const,
    score: 18,
    time: "2s ago",
  },
  {
    id: "a2",
    user: "+278411xx8821",
    action: "Send Money",
    decision: "step_up" as const,
    score: 47,
    time: "8s ago",
  },
  {
    id: "a3",
    user: "+277633xx0027",
    action: "Login attempt",
    decision: "block" as const,
    score: 81,
    time: "14s ago",
  },
  {
    id: "a4",
    user: "+278312xx9912",
    action: "Withdraw",
    decision: "approve" as const,
    score: 11,
    time: "22s ago",
  },
  {
    id: "a5",
    user: "+277877xx5512",
    action: "Send Money",
    decision: "approve" as const,
    score: 7,
    time: "34s ago",
  },
  {
    id: "a6",
    user: "+278199xx7100",
    action: "Card link",
    decision: "step_up" as const,
    score: 42,
    time: "48s ago",
  },
];

export const riskTrend = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  approved: Math.floor(120 + Math.sin(i / 3) * 40 + Math.random() * 30),
  flagged: Math.floor(20 + Math.cos(i / 4) * 8 + Math.random() * 10),
  blocked: Math.floor(4 + Math.random() * 6),
}));

export const stats = {
  decisionsToday: 18429,
  blockRate: 2.4,
  approveRate: 91.3,
  avgLatency: 187,
  fraudPrevented: "R4.82M",
};
