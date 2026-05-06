import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  Brain,
  ChevronDown,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { getInsights, type Insight } from "@/lib/api";

export const Route = createFileRoute("/app/insights")({
  head: () => ({ meta: [{ title: "AI Insights - TrustGuard AI" }] }),
  component: Insights,
});

const fallbackInsights: Insight[] = [
  {
    id: "1",
    severity: "high",
    title: "SIM swap risk is driving blocked withdrawals",
    summary: "Recent SIM swap checks explain most high-risk cash-out blocks.",
    detail:
      "TrustGuard correlated Nokia NaC SIM Swap responses with high-value withdrawal attempts above the tenant policy threshold. Recommended action: block the transaction, hold the wallet balance, and require manual account recovery before another cash-out attempt.",
    factors: [
      "SIM Swap",
      "High-value withdrawals",
      "Account recovery",
      "Manual review",
    ],
  },
  {
    id: "2",
    severity: "medium",
    title: "KYC mismatch is creating avoidable step-up reviews",
    summary: "Name and ID variance is the largest source of step-up decisions.",
    detail:
      "The KYC Match simulator is returning more partial matches for customers with abbreviated names. Recommended action: add name-normalization rules before KYC submission and track approve-after-step-up rate by tenant.",
    factors: ["KYC Match", "Name normalization", "Step-up conversion"],
  },
  {
    id: "3",
    severity: "low",
    title: "Location verification coverage is healthy",
    summary:
      "Most validation requests include usable latitude, longitude, and radius.",
    detail:
      "The location payload quality is strong enough for reliable NaC Location Verification decisions. Recommended action: require fintech tenants to send coordinates for withdrawals, loans, and card-linking events.",
    factors: ["Location Verification", "Payload quality", "Tenant policy"],
  },
];

const factorImpact = [
  { factor: "SIM Swap", impact: 78 },
  { factor: "KYC Mismatch", impact: 52 },
  { factor: "Location", impact: 46 },
  { factor: "Velocity", impact: 38 },
  { factor: "New Device", impact: 31 },
  { factor: "API Missing", impact: 18 },
];

function Insights() {
  const [open, setOpen] = useState<string | null>("1");
  const [items, setItems] = useState<Insight[]>(fallbackInsights);
  const [source, setSource] = useState<"backend" | "fallback">("fallback");

  useEffect(() => {
    getInsights()
      .then((backendInsights) => {
        setItems(
          backendInsights.map((insight) => ({
            ...insight,
            detail:
              insight.detail ??
              fallbackInsights.find((fallback) => fallback.id === insight.id)
                ?.detail ??
              insight.summary,
          })),
        );
        setSource("backend");
      })
      .catch((error) => {
        console.warn(
          "Backend insights fetch failed, using local fallback.",
          error,
        );
      });
  }, []);

  return (
    <AppShell
      title="AI Insights"
      subtitle="Network evidence, anomaly patterns, and operator actions from the trust engine"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-elegant">
            <Brain
              className="absolute -bottom-6 -right-6 h-32 w-32 opacity-10"
              strokeWidth={1}
            />
            <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest opacity-80">
              <Sparkles className="h-3.5 w-3.5" /> Daily AI summary
            </div>
            <h2 className="max-w-2xl font-display text-2xl font-semibold leading-snug">
              Fraud pressure is up 18% across high-value withdrawals. SIM swap
              and location mismatch evidence are driving most block decisions.
            </h2>
            <div className="mt-5 flex items-center gap-3 text-xs opacity-80">
              <span>Generated 2 min ago</span>
              <span>-</span>
              <span>
                Source: {source === "backend" ? "FastAPI" : "local fallback"}
              </span>
              <span>-</span>
              <span>Model: Ollama/LangChain with rule fallback</span>
            </div>
          </div>

          {items.map((insight) => {
            const isOpen = open === insight.id;
            const severityColor =
              insight.severity === "high"
                ? "var(--destructive)"
                : insight.severity === "medium"
                  ? "var(--warning)"
                  : "var(--success)";

            return (
              <motion.div
                key={insight.id}
                layout
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : insight.id)}
                  className="flex w-full items-center gap-4 p-5 text-left transition-base hover:bg-muted/50"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: `${severityColor}15`,
                      color: severityColor,
                    }}
                  >
                    <AlertOctagon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-widest"
                      style={{ color: severityColor }}
                    >
                      {insight.severity}
                    </span>
                    <h3 className="mt-0.5 font-semibold">{insight.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {insight.summary}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-base ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="px-5 pb-5"
                  >
                    <div className="pl-14">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {insight.detail}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {insight.factors.map((factor) => (
                          <span
                            key={factor}
                            className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium"
                          >
                            {factor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display font-semibold">Top risk factors</h3>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={factorImpact}
                  layout="vertical"
                  margin={{ left: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="factor"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    width={92}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="impact" radius={[0, 8, 8, 0]}>
                    {factorImpact.map((item) => (
                      <Cell
                        key={item.factor}
                        fill={
                          item.impact > 60
                            ? "var(--destructive)"
                            : item.impact > 40
                              ? "var(--warning)"
                              : "var(--primary)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-3 font-display font-semibold">Model health</h3>
            <div className="space-y-3">
              {[
                { label: "Precision", value: 0.962 },
                { label: "Recall", value: 0.911 },
                { label: "F1", value: 0.936 },
              ].map((metric) => (
                <div key={metric.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {metric.label}
                    </span>
                    <span className="font-mono font-semibold">
                      {metric.value.toFixed(3)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.value * 100}%` }}
                      transition={{ duration: 1 }}
                      className="h-full rounded-full bg-gradient-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
