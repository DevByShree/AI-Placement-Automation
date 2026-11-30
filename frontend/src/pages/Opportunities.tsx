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

type Urgency = { days: number; label: string; tone: "overdue" | "urgent" | "soon" | "ok" };

// Deadline is free text from the AI; only show an indicator if it parses as a real date.

function deadlineInfo(deadline?: string | null): Urgency | null {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (isNaN(d.getTime())) return null;
  const days = Math.ceil((d.getTime() - Date.now()) / 86400000);
  if (days < 0) return { days, label: "Closed", tone: "overdue" };
  if (days === 0) return { days, label: "Due today", tone: "urgent" };
  if (days <= 3) return { days, label: `${days}d left`, tone: "urgent" };
  if (days <= 7) return { days, label: `${days}d left`, tone: "soon" };
  return { days, label: `${days}d left`, tone: "ok" };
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

function UrgencyPill({ tone, label }: { tone: "overdue" | "urgent" | "soon" | "ok"; label: string }) {
  const map = {
    overdue: "bg-[#f2f4f7] text-[#667085]",
    urgent: "bg-[#fef3f2] text-[#b42318]",
    soon: "bg-[#fffaeb] text-[#b54708]",
    ok: "bg-[#ecfdf3] text-[#067647]",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${map[tone]}`}>{label}</span>;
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


const STATUS_OPTIONS: ApplicationStatus[] = ["NOT_APPLIED", "APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED"];

function StatusSelect({ value, onChange }: { value: string; onChange: (v: ApplicationStatus) => void }) {
  const s = STATUS_STYLE[value] ?? STATUS_STYLE.NOT_APPLIED;
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ApplicationStatus)}
      aria-label="Application status"
      className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-[11px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#7a5af8] ${s.chip}`}
    >
      {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{prettyStatus(o)}</option>)}
    </select>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl border border-[#eaecf0] p-3">
      <span className="mb-1 block text-[11px] text-[#98a2b3]">{label}</span>
      <strong className="text-[13px] font-medium text-[#344054]">{value || "Not provided"}</strong>
    </div>
  );
}

function Modal({ item, onClose, onStatus }: {
  item: EmailRecord | null; onClose: () => void; onStatus: (id: number, s: ApplicationStatus) => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  if (!item) return null;
  return (
    <div className=" fixed inset-0 z-50 grid place-items-center bg-[rgba(16,24,40,0.5)] p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div className=" max-h-[90vh] w-[min(720px,100%)] overflow-auto rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-[#eaecf0] p-5">
          <div className="flex items-center gap-3">
            <CompanyLogo name={item.company} />
            <div>
              <h3 className="m-0 text-lg font-semibold text-[#101828]">{item.company || "Unknown company"}</h3>
              <p className="m-0 text-[13px] text-[#667085]">{item.role || "Role not specified"}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full border-0 bg-[#f2f4f7] text-lg text-[#667085]">×</button>
        </div>
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
          <Detail label="Package" value={item.package} />
          <Detail label="Eligibility" value={item.eligibility} />
          <Detail label="Deadline" value={item.deadline} />
          <Detail label="Location" value={item.location} />
        </div>
        <div className="flex flex-wrap items-center gap-4 px-5 pb-4">
          <StatusSelect value={statusOf(item)} onChange={(s) => onStatus(item.id, s)} />
          {item.application_url && (
            <a href={item.application_url} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-[#6941c6] no-underline hover:underline">
              Open application link ↗
            </a>
          )}
        </div>
        <div className="px-5 pb-5">
          <h4 className="m-0 mb-1 text-[13px] font-semibold text-[#344054]">Original email</h4>
          <p className="mt-0 mb-2 text-xs text-[#667085]">{item.subject}</p>
          <pre className="m-0 whitespace-pre-wrap rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-3.5 text-[11px] leading-relaxed text-[#475467]">
            {item.rawBody || "No email body stored."}
          </pre>
        </div>
      </div>
    </div>
  );
}

type Sort = "newest" | "deadline" | "company";

export default function Opportunities() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState<Sort>("newest");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EmailRecord | null>(null);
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

  const updateStatus = async (id: number, status: ApplicationStatus) => {
    try {
      await updateEmailStatus(id, status);
      setEmails((cur) => cur.map((i) => (i.id === id ? { ...i, application_status: status } : i)));
      const moved = status !== "NOT_APPLIED";
      if (moved) setSelected((c) => (c?.id === id ? null : c));
      else setSelected((c) => (c?.id === id ? { ...c, application_status: status } : c));
      toast(moved ? `Moved to Applications as ${prettyStatus(status)}` : "Status reset to Not Applied");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to update status.", "error");
    }
  };

  const opportunities = useMemo(() => emails.filter((i) => !isTracked(i)), [emails]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = opportunities.filter((i) => {
      const okFilter = filter === "ALL" || i.email_type === filter ||
        (filter === "URGENT" && (deadlineInfo(i.deadline)?.tone === "urgent"));
      const hay = [i.company, i.role, i.subject, i.location, i.eligibility].filter(Boolean).join(" ").toLowerCase();
      return okFilter && (!q || hay.includes(q));
    });
    const byNewest = (a: EmailRecord, b: EmailRecord) => b.id - a.id;
    if (sort === "company") list.sort((a, b) => (a.company || "~").localeCompare(b.company || "~"));
    else if (sort === "deadline") {
      const t = (i: EmailRecord) => { const d = new Date(i.deadline || ""); return isNaN(d.getTime()) ? Infinity : d.getTime(); };
      list.sort((a, b) => t(a) - t(b));
    } else list.sort(byNewest);
    return list;
  }, [opportunities, filter, search, sort]);

  const field = "rounded-lg border border-[#d0d5dd] bg-white px-3 py-2 text-[13px] text-[#344054] outline-none focus:border-[#a78bfa] focus:ring-2 focus:ring-[#7a5af8]/20";

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
      <PageHeader title="Opportunities" subtitle="Placement emails you haven't acted on yet. Set a status and they move to Applications." onRefresh={load} refreshing={loading} />
      <ErrorBanner message={error} onClose={() => setError("")} />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#eaecf0] p-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, role, location…" className={`${field} min-w-[200px] flex-1`} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={field} aria-label="Filter">
            <option value="ALL">All types</option>
            <option value="URGENT">Urgent deadlines</option>
            <option value="JOB_OPPORTUNITY">Job opportunity</option>
            <option value="ASSESSMENT">Assessment</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OTHER">Needs review</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field} aria-label="Sort">
            <option value="newest">Newest first</option>
            <option value="deadline">Nearest deadline</option>
            <option value="company">Company A–Z</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState title="No opportunities to show" text="New placement emails from your inbox appear here. Run the n8n workflow, or clear the filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr className="bg-[#f9fafb] text-left text-[12px] font-medium text-[#667085]">
                  {["Company", "Package", "Eligibility", "Deadline", "Status", ""].map((h, i) => (
                    <th key={i} className="border-b border-[#eaecf0] px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((i) => {
                  const u = deadlineInfo(i.deadline);
                  return (
                    <tr key={i.id} className="group transition-colors hover:bg-[#fafaff]">
                      <td className="border-b border-[#f2f4f7] px-4 py-3">
                        <div className="flex items-center gap-3">
                          <CompanyLogo name={i.company} />
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-semibold text-[#101828]">{i.company || "Unknown company"}</div>
                            <div className="truncate text-[12px] text-[#667085]">{i.role || "Role not specified"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-[#f2f4f7] px-4 py-3 text-[13px] text-[#475467]">{i.package || "—"}</td>
                      <td className="max-w-[220px] truncate border-b border-[#f2f4f7] px-4 py-3 text-[13px] text-[#475467]" title={i.eligibility || ""}>{i.eligibility || "—"}</td>
                      <td className="border-b border-[#f2f4f7] px-4 py-3 text-[13px] text-[#475467]">
                        <div className="flex items-center gap-2">
                          <span>{i.deadline || "—"}</span>
                          {u && <UrgencyPill tone={u.tone} label={u.label} />}
                        </div>
                      </td>
                      <td className="border-b border-[#f2f4f7] px-4 py-3">
                        <StatusSelect value={statusOf(i)} onChange={(s) => updateStatus(i.id, s)} />
                      </td>
                      <td className="border-b border-[#f2f4f7] px-4 py-3 text-right">
                        <button onClick={() => setSelected(i)} className="rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-[12px] font-semibold text-[#6941c6] hover:border-[#e9d7fe] hover:bg-[#f9f5ff]">
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="flex justify-between px-0.5 pt-4 text-[12px] text-[#98a2b3]">
        <span>Placement AI</span>
        <span>{rows.length} of {opportunities.length} opportunities</span>
      </div>

      <Modal item={selected} onClose={() => setSelected(null)} onStatus={updateStatus} />
      {toastNode}
    </div>
  );
}