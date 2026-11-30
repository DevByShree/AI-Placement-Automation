import { useEffect, useMemo, useState } from "react";
import { getEmails, updateEmailStatus } from "../api";
import type { ApplicationStatus, EmailRecord } from "../type";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TRACKED = ["APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED"] as const;

function prettyStatus(value: string = ""): string {
  return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusOf(item: Pick<EmailRecord, "application_status">): string {
  return String(item.application_status || "NOT_APPLIED").trim().toUpperCase().replace(/\s+/g, "_");
}

function isTracked(item: Pick<EmailRecord, "application_status">): boolean {
  return (TRACKED as readonly string[]).includes(statusOf(item));
}

// Real timestamp from the record (created_at preferred, then received_at). null if unparseable.

const STATUS_STYLE: Record<string, { chip: string; dot: string; hex: string }> = {
  NOT_APPLIED: { chip: "bg-[#f2f4f7] text-[#475467]", dot: "bg-[#98a2b3]", hex: "#98a2b3" },
  APPLIED: { chip: "bg-[#eff4ff] text-[#3538cd]", dot: "bg-[#444ce7]", hex: "#444ce7" },
  ASSESSMENT: { chip: "bg-[#fffaeb] text-[#b54708]", dot: "bg-[#f79009]", hex: "#f79009" },
  INTERVIEW: { chip: "bg-[#f4f3ff] text-[#5925dc]", dot: "bg-[#7a5af8]", hex: "#7a5af8" },
  SELECTED: { chip: "bg-[#ecfdf3] text-[#067647]", dot: "bg-[#12b76a]", hex: "#12b76a" },
  REJECTED: { chip: "bg-[#fef3f2] text-[#b42318]", dot: "bg-[#f04438]", hex: "#f04438" },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.NOT_APPLIED;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {prettyStatus(status)}
    </span>
  );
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

function CompanyLogo({ name }: { name?: string | null }) {
  const letter = (name || "?").trim().slice(0, 1).toUpperCase();
  const hue = [...(name || "?")].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-sm font-semibold"
      style={{ background: `hsl(${hue} 70% 94%)`, color: `hsl(${hue} 55% 35%)` }}
    >
      {letter}
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[#f4f3ff] text-[#7a5af8]">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>
      </div>
      <h4 className="m-0 text-sm font-semibold text-[#344054]">{title}</h4>
      <p className="mx-auto mt-1.5 max-w-[420px] text-[13px] leading-relaxed text-[#667085]">{text}</p>
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const toastNode = (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-xl border bg-white px-4 py-3 text-[13px] font-medium shadow-lg ${t.tone === "success" ? "border-[#abefc6] text-[#067647]" : "border-[#fecdca] text-[#b42318]"
            }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );

  return { toast, toastNode };
}


const STAGES = ["APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED"] as const;

// Timeline: stage reached = current stage index. Rejected is shown as its own end state.
function Timeline({ status }: { status: string }) {
  const rejected = status === "REJECTED";
  const idx = STAGES.indexOf(status as (typeof STAGES)[number]);
  return (
    <div className="flex items-center" aria-label={`Progress: ${prettyStatus(status)}`}>
      {STAGES.map((s, n) => {
        const done = !rejected && idx >= n;
        return (
          <div key={s} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <span
                className="h-2.5 w-2.5 rounded-full border-2 transition-colors"
                style={{ borderColor: done ? STATUS_STYLE[s].hex : "#d0d5dd", background: done ? STATUS_STYLE[s].hex : "#fff" }}
              />
              <span className={`text-[10px] ${done ? "font-semibold text-[#344054]" : "text-[#98a2b3]"}`}>{prettyStatus(s)}</span>
            </div>
            {n < STAGES.length - 1 && (
              <span className="mx-1.5 mb-4 h-[2px] w-6 rounded sm:w-9" style={{ background: !rejected && idx > n ? STATUS_STYLE[STAGES[n + 1]].hex : "#e4e7ec" }} />
            )}
          </div>
        );
      })}
      {rejected && <span className="mb-4 ml-3"><StatusBadge status="REJECTED" /></span>}
    </div>
  );
}

export default function Applications() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const { toast, toastNode } = useToast();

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

  const applications = useMemo(() => emails.filter(isTracked), [emails]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    applications.forEach((a) => { const s = statusOf(a); c[s] = (c[s] ?? 0) + 1; });
    return c;
  }, [applications]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications
      .filter((a) => filter === "ALL" || statusOf(a) === filter)
      .filter((a) => !q || [a.company, a.role, a.location].filter(Boolean).join(" ").toLowerCase().includes(q))
      .sort((a, b) => b.id - a.id);
  }, [applications, filter, search]);

  const updateStatus = async (id: number, status: ApplicationStatus) => {
    try {
      await updateEmailStatus(id, status);
      setEmails((cur) => cur.map((i) => (i.id === id ? { ...i, application_status: status } : i)));
      toast(status === "NOT_APPLIED" ? "Moved back to Opportunities" : `Status updated to ${prettyStatus(status)}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to update status.", "error");
    }
  };

  const field = "rounded-lg border border-[#d0d5dd] bg-white px-3 py-2 text-[13px] text-[#344054] outline-none focus:border-[#a78bfa] focus:ring-2 focus:ring-[#7a5af8]/20";

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
      <PageHeader title="Applications" subtitle="Follow each application from applied to offer." onRefresh={load} refreshing={loading} />
      <ErrorBanner message={error} onClose={() => setError("")} />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {TRACKED.map((s) => {
          const active = filter === s;
          return (
            <button
              key={s}
              onClick={() => setFilter(active ? "ALL" : s)}
              aria-pressed={active}
              className={`transition hover:-translate-y-0.5 hover:shadow-lg rounded-2xl border bg-white p-4 text-left ${active ? "border-[#7a5af8] ring-2 ring-[#7a5af8]/15" : "border-[#e4e7ec]"}`}
            >
              <span className="flex items-center gap-2 text-[13px] font-medium text-[#667085]">
                <span className="h-2 w-2 rounded-full" style={{ background: STATUS_STYLE[s].hex }} />
                {s === "INTERVIEW" ? "Interviews" : prettyStatus(s)}
              </span>
              <span className="mt-2 block text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#101828] tabular-nums">
                {loading ? "–" : counts[s] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#eaecf0] p-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search applications…" className={`${field} min-w-[200px] flex-1`} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={field} aria-label="Filter by status">
            <option value="ALL">All statuses</option>
            {TRACKED.map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState title="No applications yet" text="Set a status on an opportunity and it will show up here with its progress." />
        ) : (
          <ul className="m-0 list-none p-0">
            {rows.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#f2f4f7] px-4 py-4 transition-colors last:border-0 hover:bg-[#fafaff]">
                <div className="flex min-w-[220px] flex-1 items-center gap-3">
                  <CompanyLogo name={a.company} />
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold text-[#101828]">{a.company || "Unknown company"}</div>
                    <div className="truncate text-[12px] text-[#667085]">
                      {[a.role, a.package].filter(Boolean).join(" · ") || "Details not provided"}
                    </div>
                  </div>
                </div>
                <Timeline status={statusOf(a)} />
                <select
                  value={statusOf(a)}
                  onChange={(e) => updateStatus(a.id, e.target.value as ApplicationStatus)}
                  aria-label="Change status"
                  className="rounded-lg border border-[#d0d5dd] bg-white px-2.5 py-1.5 text-[12px] text-[#344054] outline-none focus:border-[#a78bfa]"
                >
                  <option value="NOT_APPLIED">Move to Opportunities</option>
                  {TRACKED.map((s) => <option key={s} value={s}>{prettyStatus(s)}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {toastNode}
    </div>
  );
}