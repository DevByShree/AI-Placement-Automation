import { useEffect, useMemo, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { getEmails, API_URL } from "../api";
import type { EmailRecord } from "../type";
import type { ReactNode } from "react";

const TRACKED = ["APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED"] as const;

function prettyStatus(value: string = ""): string {
  return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusOf(item: Pick<EmailRecord, "application_status">): string {
  return String(item.application_status || "NOT_APPLIED").trim().toUpperCase().replace(/\s+/g, "_");
}

function dateOf(item: any): Date | null {
  const raw = item.created_at ?? item.createdAt ?? item.received_at ?? item.receivedAt;
  if (!raw) return null;
  const cleaned = String(raw).replace(/^Date:\s*/i, "").replace(" ", "T");
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d;
  const d2 = new Date(String(raw).replace(/^Date:\s*/i, ""));
  return isNaN(d2.getTime()) ? null : d2;
}

const STATUS_STYLE: Record<string, { chip: string; dot: string; hex: string }> = {
  NOT_APPLIED: { chip: "bg-[#f2f4f7] text-[#475467]", dot: "bg-[#98a2b3]", hex: "#98a2b3" },
  APPLIED: { chip: "bg-[#eff4ff] text-[#3538cd]", dot: "bg-[#444ce7]", hex: "#444ce7" },
  ASSESSMENT: { chip: "bg-[#fffaeb] text-[#b54708]", dot: "bg-[#f79009]", hex: "#f79009" },
  INTERVIEW: { chip: "bg-[#f4f3ff] text-[#5925dc]", dot: "bg-[#7a5af8]", hex: "#7a5af8" },
  SELECTED: { chip: "bg-[#ecfdf3] text-[#067647]", dot: "bg-[#12b76a]", hex: "#12b76a" },
  REJECTED: { chip: "bg-[#fef3f2] text-[#b42318]", dot: "bg-[#f04438]", hex: "#f04438" },
};

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#e4e7ec] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
      {children}
    </section>
  );
}

function PageHeader(props: {
  title: string;
  subtitle: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  badge?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="m-0 text-[28px] font-semibold tracking-[-0.02em] text-[#101828]">{props.title}</h1>
          {props.badge}
        </div>
        <p className="mt-1.5 mb-0 text-sm text-[#667085]">{props.subtitle}</p>
      </div>
      {props.onRefresh && (
        <button
          onClick={props.onRefresh}
          disabled={props.refreshing}
          className="transition hover:bg-[#f9fafb] inline-flex items-center gap-2 rounded-lg border border-[#d0d5dd] bg-white px-3.5 py-2 text-[13px] font-medium text-[#344054] disabled:opacity-60"
        >
          <svg className={`h-4 w-4 ${props.refreshing ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          {props.refreshing ? "Refreshing" : "Refresh"}
        </button>
      )}
    </header>
  );
}

function ErrorBanner({ message, onClose }: { message: string; onClose: () => void }) {
  if (!message) return null;
  return (
    <div className="mb-4 flex items-center justify-between rounded-xl border border-[#fecdca] bg-[#fef3f2] px-4 py-3 text-[13px] text-[#b42318]">
      <span>{message}</span>
      <button onClick={onClose} aria-label="Dismiss" className="border-0 bg-transparent text-lg leading-none text-inherit">×</button>
    </div>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-[#eef0f4] ${className}`} />;
}

function useCountUp(target: number, duration = 700): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}


function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function StatCard({ label, value, icon, accent, loading }: {
  label: string; value: number; icon: string; accent: string; loading: boolean;
}) {
  const shown = useCountUp(value);
  return (
    <div className="transition hover:-translate-y-0.5 hover:shadow-lg relative overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: accent }} />
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-[#667085]">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg text-sm" style={{ background: `${accent}18`, color: accent }}>
          {icon}
        </span>
      </div>
      {loading ? <Skeleton className="mt-3 h-8 w-16" /> : (
        <div className="mt-2 text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#101828] tabular-nums">{shown}</div>
      )}
    </div>
  );
}

const TYPE_COLORS: Record<string, string> = {
  JOB_OPPORTUNITY: "#444ce7", ASSESSMENT: "#f79009", INTERVIEW: "#7a5af8",
  SELECTION: "#12b76a", REJECTION: "#f04438", OTHER: "#98a2b3",
};

export default function Dashboard() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getEmails();
      setEmails(data.emails || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load emails.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { NOT_APPLIED: 0, APPLIED: 0, ASSESSMENT: 0, INTERVIEW: 0, SELECTED: 0, REJECTED: 0 };
    emails.forEach((e) => { const s = statusOf(e); c[s] = (c[s] ?? 0) + 1; });
    return c;
  }, [emails]);

  const tracked = TRACKED.reduce((n, s) => n + (counts[s] ?? 0), 0);
  const review = emails.filter((e) => e.email_type === "OTHER").length;
  // Reached interview stage or beyond = interview + selected
  const reachedInterview = counts.INTERVIEW + counts.SELECTED;
  const conversion = tracked ? Math.round((reachedInterview / tracked) * 100) : 0;

  const distribution = useMemo(
    () => Object.entries(counts).filter(([, v]) => v > 0).map(([k, v]) => ({ key: k, name: prettyStatus(k), value: v })),
    [counts]
  );

  // Emails received per day, from real timestamps
  const overTime = useMemo(() => {
    const map = new Map<string, number>();
    emails.forEach((e) => {
      const d = dateOf(e);
      if (!d) return;
      const k = d.toISOString().slice(0, 10);
      map.set(k, (map.get(k) ?? 0) + 1);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" }), count,
    }));
  }, [emails]);

  // Emails per day split by what the AI classified them as
  const activity = useMemo(() => {
    const map = new Map<string, Record<string, number>>();
    emails.forEach((e) => {
      const d = dateOf(e);
      if (!d) return;
      const k = d.toISOString().slice(0, 10);
      const row = map.get(k) ?? {};
      row[e.email_type] = (row[e.email_type] ?? 0) + 1;
      map.set(k, row);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, row]) => ({
      date: new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" }), ...row,
    }));
  }, [emails]);

  const funnel = ["APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED"].map((s) => ({
    status: s, value: counts[s] ?? 0,
  }));
  const funnelMax = Math.max(1, ...funnel.map((f) => f.value));

  const tip = { contentStyle: { borderRadius: 10, border: "1px solid #e4e7ec", fontSize: 12, boxShadow: "0 8px 24px rgba(16,24,40,0.08)" } };

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
      <PageHeader
        title={`${greeting()}`}
        subtitle="Here is where your placement search stands right now."
        onRefresh={load}
        refreshing={loading}
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e9d7fe] bg-[#f9f5ff] px-2.5 py-1 text-[11px] font-medium text-[#6941c6]">
            <span className="animate-pulse h-1.5 w-1.5 rounded-full bg-[#7a5af8]" /> AI is watching your inbox
          </span>
        }
      />
      <ErrorBanner message={error} onClose={() => setError("")} />

      <div className="mb-5 grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-5">
        <StatCard loading={loading} label="Total opportunities" value={emails.length} icon="◈" accent="#444ce7" />
        <StatCard loading={loading} label="Applied" value={tracked} icon="✓" accent="#7a5af8" />
        <StatCard loading={loading} label="Interviews" value={counts.INTERVIEW} icon="◎" accent="#f79009" />
        <StatCard loading={loading} label="Selected" value={counts.SELECTED} icon="★" accent="#12b76a" />
        <StatCard loading={loading} label="Needs review" value={review} icon="!" accent="#f04438" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="m-0 text-[15px] font-semibold text-[#101828]">Opportunities over time</h3>
          <p className="mt-1 mb-4 text-[13px] text-[#667085]">Placement emails received per day.</p>
          <div className="h-[260px]">
            {loading ? <Skeleton className="h-full w-full" /> : overTime.length === 0 ? (
              <p className="pt-24 text-center text-[13px] text-[#667085]">No dated emails yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overTime} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7a5af8" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#7a5af8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef0f4" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  <Area type="monotone" dataKey="count" name="Emails" stroke="#7a5af8" strokeWidth={2.5} fill="url(#gArea)" animationDuration={800} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="m-0 text-[15px] font-semibold text-[#101828]">Status distribution</h3>
          <p className="mt-1 mb-2 text-[13px] text-[#667085]">All emails by application status.</p>
          <div className="h-[260px]">
            {loading ? <Skeleton className="h-full w-full" /> : distribution.length === 0 ? (
              <p className="pt-24 text-center text-[13px] text-[#667085]">Nothing to show yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={2} animationDuration={800}>
                    {distribution.map((d) => <Cell key={d.key} fill={STATUS_STYLE[d.key]?.hex ?? "#98a2b3"} />)}
                  </Pie>
                  <Tooltip {...tip} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h3 className="m-0 text-[15px] font-semibold text-[#101828]">Inbox activity</h3>
          <p className="mt-1 mb-4 text-[13px] text-[#667085]">What the AI classified each day's emails as.</p>
          <div className="h-[240px]">
            {loading ? <Skeleton className="h-full w-full" /> : activity.length === 0 ? (
              <p className="pt-20 text-center text-[13px] text-[#667085]">No activity yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activity} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid stroke="#eef0f4" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} cursor={{ fill: "#f9fafb" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  {Object.keys(TYPE_COLORS).map((t) => (
                    <Bar key={t} dataKey={t} name={prettyStatus(t)} stackId="a" fill={TYPE_COLORS[t]} animationDuration={800} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="m-0 text-[15px] font-semibold text-[#101828]">Application progress</h3>
          <p className="mt-1 mb-4 text-[13px] text-[#667085]">How many sit at each stage.</p>

          <div className="mb-5 flex items-end justify-between rounded-xl bg-[#f9f5ff] px-4 py-3">
            <div>
              <div className="text-[12px] font-medium text-[#6941c6]">Interview conversion</div>
              <div className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#101828] tabular-nums">{conversion}%</div>
            </div>
            <div className="pb-1 text-right text-[12px] text-[#667085]">
              {reachedInterview} of {tracked} applications<br />reached interview
            </div>
          </div>

          <div className="space-y-3.5">
            {funnel.map((f) => (
              <div key={f.status}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="font-medium text-[#344054]">{prettyStatus(f.status)}</span>
                  <span className="tabular-nums text-[#667085]">{f.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f2f4f7]">
                  <div className=" h-full rounded-full" style={{ width: `${(f.value / funnelMax) * 100}%`, background: STATUS_STYLE[f.status].hex }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <footer className="flex flex-wrap justify-between gap-2 px-0.5 pt-6 text-[11px] text-[#98a2b3]">
        <span>Placement AI · Local AI, n8n, Gmail, SQLite</span>
        <span>API: {API_URL || "same origin (Vite proxy)"}</span>
      </footer>
    </div>
  );
}