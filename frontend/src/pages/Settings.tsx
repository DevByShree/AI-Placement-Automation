import { useEffect, useState } from "react";
import { getEmails, API_URL } from "../api";
import type { ReactNode } from "react";

const TRACKED = ["APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED"] as const;

function prettyStatus(value: string = ""): string {
  return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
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

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-[#eef0f4] ${className}`} />;
}


type Health = { state: "loading" | "ok" | "down"; total: number; last: Date | null };

function Row({ label, value, tone }: { label: string; value: string; tone?: "ok" | "down" }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#f2f4f7] py-3 last:border-0">
      <span className="text-[13px] text-[#667085]">{label}</span>
      <span className={`text-right text-[13px] font-medium ${tone === "ok" ? "text-[#067647]" : tone === "down" ? "text-[#b42318]" : "text-[#344054]"}`}>{value}</span>
    </div>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <Card>
      <div className="border-b border-[#eaecf0] px-5 py-4">
        <h3 className="m-0 text-[15px] font-semibold text-[#101828]">{title}</h3>
        <p className="mt-1 mb-0 text-[13px] text-[#667085]">{text}</p>
      </div>
      <div className="px-5 py-1">{children}</div>
    </Card>
  );
}

export default function Settings() {
  const [h, setH] = useState<Health>({ state: "loading", total: 0, last: null });

  useEffect(() => {
    getEmails()
      .then((d) => {
        const list = d.emails || [];
        const times = list.map(dateOf).filter(Boolean) as Date[];
        const last = times.length ? new Date(Math.max(...times.map((t) => t.getTime()))) : null;
        setH({ state: "ok", total: list.length, last });
      })
      .catch(() => setH({ state: "down", total: 0, last: null }));
  }, []);

  const ok = h.state === "ok";

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
      <PageHeader title="Settings" subtitle="Connection status and how Placement AI is set up." />

      <div className="grid max-w-[880px] gap-4">
        <Section title="Backend and inbox" text="Checked live when this page opens.">
          {h.state === "loading" ? <Skeleton className="my-3 h-16 w-full" /> : (
            <>
              <Row label="Backend API" value={ok ? "Connected" : "Unreachable"} tone={ok ? "ok" : "down"} />
              <Row label="API address" value={API_URL || "Same origin (Vite proxy)"} />
              <Row label="Emails stored" value={ok ? String(h.total) : "—"} />
              <Row label="Latest email" value={h.last ? h.last.toLocaleString() : "No dated emails yet"} />
            </>
          )}
        </Section>

        <Section title="AI engine" text="Emails are classified on this machine, nothing is sent to a cloud model.">
          <Row label="Engine" value="Local Transformers.js" />
          <Row label="Processing" value="Running locally" tone="ok" />
        </Section>

        <Section title="Automation" text="How emails get from Gmail into this dashboard.">
          <Row label="Pipeline" value="Gmail → n8n workflow → AI engine → SQLite" />
          <Row label="Gmail account" value="Managed in your n8n workflow credentials" />
        </Section>

        <Section title="Application preferences" text="Statuses that move an email from Opportunities to Applications.">
          <div className="flex flex-wrap gap-2 py-3.5">
            {TRACKED.map((s) => (
              <span key={s} className="rounded-full bg-[#f2f4f7] px-3 py-1 text-[12px] font-medium text-[#344054]">{prettyStatus(s)}</span>
            ))}
          </div>
          <p className="mt-0 mb-3 text-[12px] text-[#98a2b3]">Set an email back to “Not Applied” to return it to Opportunities.</p>
        </Section>
      </div>
    </div>
  );
}