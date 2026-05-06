import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Check, Copy, Play, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  simulateNacRisk,
  type ActionType,
  type NacRiskRequest,
} from "@/lib/api";
import type { RiskResult } from "@/lib/risk-engine";

export const Route = createFileRoute("/app/api")({
  head: () => ({ meta: [{ title: "API Playground - TrustGuard AI" }] }),
  component: ApiPlayground,
});

const defaultAmounts: Record<ActionType, number> = {
  login: 0,
  send: 1200,
  withdraw: 5000,
  loan: 10000,
};

function ApiPlayground() {
  const [phone, setPhone] = useState("+3672123456");
  const [action, setAction] = useState<ActionType>("withdraw");
  const [amount, setAmount] = useState("5000");
  const [rapidApiKey, setRapidApiKey] = useState("");
  const [customerName, setCustomerName] = useState("Federica Sanchez Arjona");
  const [idDocument, setIdDocument] = useState("66666666q");
  const [latitude, setLatitude] = useState("47");
  const [longitude, setLongitude] = useState("19");
  const [radiusMeters, setRadiusMeters] = useState("10000");
  const [response, setResponse] = useState<ApiDecisionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const payload = useMemo<NacRiskRequest>(
    () => ({
      phone,
      action,
      amount: action === "login" ? 0 : numberOrDefault(amount, 0),
      nac: {
        rapidApiKey,
        customerName,
        idDocument,
        latitude: numberOrUndefined(latitude),
        longitude: numberOrUndefined(longitude),
        radiusMeters: numberOrDefault(radiusMeters, 2000),
      },
    }),
    [
      action,
      amount,
      customerName,
      idDocument,
      latitude,
      longitude,
      phone,
      radiusMeters,
      rapidApiKey,
    ],
  );

  const curl = `curl -X POST http://127.0.0.1:8000/api/risk/nac-simulate \\
  -H "Authorization: Bearer demo" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(payload, null, 2)}'`;

  async function run() {
    setLoading(true);
    setResponse(null);
    setError(null);

    try {
      const result = await simulateNacRisk(payload);
      setResponse({
        request_id: `risk_${crypto.randomUUID().slice(0, 8)}`,
        endpoint: "/api/risk/nac-simulate",
        timestamp: new Date().toISOString(),
        ...result,
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The validation API request failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  function copyCurl() {
    navigator.clipboard.writeText(curl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <AppShell
      title="API Playground"
      subtitle="Fintech integration console for Nokia NaC-backed risk validation"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                  POST
                </span>
                <span className="truncate font-mono text-xs">
                  /api/risk/nac-simulate
                </span>
              </div>
              <button
                type="button"
                onClick={copyCurl}
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-base hover:text-foreground"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-success" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copied ? "Copied" : "Copy cURL"}
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-relaxed text-muted-foreground">
                This console calls the backend directly. It does not fabricate a
                local fallback, so integration errors remain visible.
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="simulator phone">
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="field"
                  />
                </Field>
                <Field label="action">
                  <select
                    value={action}
                    onChange={(event) => {
                      const nextAction = event.target.value as ActionType;
                      setAction(nextAction);
                      setAmount(String(defaultAmounts[nextAction]));
                    }}
                    className="field"
                  >
                    <option value="login">login</option>
                    <option value="send">send</option>
                    <option value="withdraw">withdraw</option>
                    <option value="loan">loan</option>
                  </select>
                </Field>
                <Field label="amount">
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={amount}
                    disabled={action === "login"}
                    onChange={(event) => setAmount(event.target.value)}
                    className="field disabled:opacity-60"
                  />
                </Field>
              </div>

              <Field label="NaC application key">
                <input
                  type="password"
                  value={rapidApiKey}
                  onChange={(event) => setRapidApiKey(event.target.value)}
                  className="field"
                  placeholder="Paste simulator key"
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="customer name">
                  <input
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    className="field"
                  />
                </Field>
                <Field label="ID document">
                  <input
                    value={idDocument}
                    onChange={(event) => setIdDocument(event.target.value)}
                    className="field"
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="latitude">
                  <input
                    type="number"
                    value={latitude}
                    onChange={(event) => setLatitude(event.target.value)}
                    className="field"
                  />
                </Field>
                <Field label="longitude">
                  <input
                    type="number"
                    value={longitude}
                    onChange={(event) => setLongitude(event.target.value)}
                    className="field"
                  />
                </Field>
                <Field label="radius">
                  <input
                    type="number"
                    value={radiusMeters}
                    onChange={(event) => setRadiusMeters(event.target.value)}
                    className="field"
                  />
                </Field>
              </div>

              <button
                type="button"
                onClick={run}
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary py-3 font-semibold text-primary-foreground shadow-elegant transition-spring hover:shadow-glow disabled:opacity-60"
              >
                <Play className="h-4 w-4" />
                {loading
                  ? "Calling validation API..."
                  : "Send validation request"}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-foreground p-5 font-mono text-xs leading-relaxed text-background">
            <div className="mb-2 text-background/60"># cURL</div>
            <pre>{curl}</pre>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
            <span className="font-mono text-xs">Response</span>
            {response && (
              <span className="rounded bg-success px-2 py-0.5 font-mono text-[10px] font-bold text-success-foreground">
                200 OK
              </span>
            )}
          </div>
          <div className="p-5">
            {!response && !loading && !error && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Send a request to see the fintech-facing risk decision payload.
              </div>
            )}
            {loading && (
              <div className="space-y-2 py-2">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="h-4 rounded bg-muted shimmer" />
                ))}
              </div>
            )}
            {error && !loading && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                <div className="mb-2 flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4" />
                  Validation request failed
                </div>
                {error}
              </div>
            )}
            {response && (
              <>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs text-success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Backend decision from Nokia NaC evidence
                </div>
                <motion.pre
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="overflow-x-auto font-mono text-xs leading-relaxed"
                >
                  {JSON.stringify(response, null, 2)}
                </motion.pre>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

type ApiDecisionResponse = RiskResult & {
  request_id: string;
  endpoint: string;
  timestamp: string;
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="font-semibold text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function numberOrUndefined(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function numberOrDefault(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
