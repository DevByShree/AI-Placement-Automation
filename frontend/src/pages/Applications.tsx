import { useEffect, useMemo, useState } from "react";
import { getEmails, updateEmailStatus } from "../api";

import type { ApplicationFilter, ApplicationStatus, EmailRecord, StatusBadgeProps, } from "../type";


const APPLICATION_STATUSES: ApplicationStatus[] = [
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "SELECTED",
  "REJECTED",
];


function prettyStatus(value: string = ""): string {
  return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}


function StatusBadge({ status }: StatusBadgeProps) {

  const classes: Partial<Record<ApplicationStatus, string>> = {
    APPLIED: "bg-[#eef4ff] text-[#3659a8]",
    ASSESSMENT: "bg-[#fff7e8] text-[#a15c00]",
    INTERVIEW: "bg-[#f2edff] text-[#6c35a8]",
    SELECTED: "bg-[#ecfdf3] text-[#16734a]",
    REJECTED: "bg-[#fff1f3] text-[#b4233f]",
  };

  return (
    <span className={`inline-block rounded-full px-2 py-1.25 text-[9px] font-extrabold uppercase ${classes[status] || "bg-[#f2f4f7] text-[#667085]"}`} >
      {prettyStatus(status)}
    </span>
  );
}


export default function Applications() {

  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [filter, setFilter] =
    useState<ApplicationFilter>("ALL");


  const loadEmails = async (): Promise<void> => {
    try {
      setLoading(true);
      setError("");

      const data = await getEmails();

      setEmails(data.emails || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load emails."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadEmails();
  }, []);


  const applications = useMemo<EmailRecord[]>(() => {
    return emails.filter((item) =>
      APPLICATION_STATUSES.includes(
        item.application_status
      )
    );
  }, [emails]);


  const filteredApplications = useMemo<EmailRecord[]>(() => {

    if (filter === "ALL") {
      return applications;
    }

    return applications.filter(
      (item) =>
        item.application_status === filter
    );

  }, [applications, filter]);


  const updateStatus = async (
    id: number,
    status: ApplicationStatus
  ): Promise<void> => {

    try {
      await updateEmailStatus(id, status);

      setEmails((current) =>
        current.map((item) =>
          item.id === id
            ? {
              ...item,
              application_status:
                status,
            }
            : item
        )
      );

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update status."
      );
    }
  };


  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#172033] px-10.5 py-8.5 max-[800px]:px-4.5 max-[800px]:py-6">

      {/* Header */}
      <header className="flex justify-between gap-5 items-start mb-7 max-[600px]:flex-col">
        <div>
          <p className="m-0 mb-1.75 text-[10px] font-extrabold tracking-[1.3px] text-[#7c3aed]">
            APPLICATION TRACKING
          </p>

          <h2 className="m-0 text-[28px] font-bold tracking-[-0.7px]">
            Applications
          </h2>

          <p className="text-[#667085] mt-1.75 mb-0 text-[13px]">
            Track the status of your placement applications.
          </p>
        </div>

        <button
          onClick={loadEmails}
          className="border border-[#d8dee9] bg-white rounded-lg px-3.25 py-2.25 text-[#344054] text-xs hover:bg-gray-50"
        >
          ↻ Refresh
        </button>
      </header>

      {/* Error */}
      {error && (
        <div className="bg-[#fff1f3] text-[#b4233f] border border-[#ffd6dc] px-3.25 py-2.5 rounded-[9px] flex justify-between mb-3.75 text-xs">
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            className="border-0 bg-transparent text-inherit text-lg"
          >
            ×
          </button>
        </div>
      )}

      {/* Status summary */}
      <div className="grid grid-cols-5 gap-3.25 mb-5 max-[1000px]:grid-cols-3 max-[600px]:grid-cols-2">

        {APPLICATION_STATUSES.map((status) => (
          <div
            key={status}
            className="bg-white border border-[#e9edf4] rounded-xl p-4"
          >
            <p className="text-[#98a2b3] text-[9px] font-extrabold uppercase m-0 mb-2">
              {prettyStatus(status)}
            </p>

            <p className="text-[22px] font-bold m-0">
              {
                applications.filter(
                  (item) =>
                    item.application_status === status
                ).length
              }
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <section className="bg-white border border-[#e9edf4] rounded-[14px] overflow-hidden">

        <div className="px-5.5 py-5 border-b border-[#edf0f5] flex justify-between items-center max-[700px]:flex-col max-[700px]:items-stretch gap-3">

          <div>
            <h3 className="m-0 text-base font-semibold">
              My Applications
            </h3>

            <p className="m-0 mt-1.25 text-[#667085] text-[11px]">
              Applications tracked from placement opportunities.
            </p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as ApplicationFilter)}
            className="border border-[#dfe4ec] rounded-lg px-2.75 py-2.25 bg-white outline-none text-xs text-[#344054]"
          >
            <option value="ALL">All Applications</option>

            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {prettyStatus(status)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-18 text-center text-[#667085] text-xs">
            Loading applications...
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="p-18 text-center text-[#667085]">

            <div className="mx-auto mb-3 w-11 h-11 rounded-xl grid place-items-center bg-[#f1edff] text-[#7c3aed]">
              ✓
            </div>

            <h4 className="m-0 text-sm text-[#344054]">
              No applications found
            </h4>

            <p className="max-w-110 mx-auto mt-1.75 text-xs leading-[1.6]">
              Change the status of an opportunity to track it here.
            </p>
          </div>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 border-collapse">

              <thead>
                <tr>
                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    COMPANY
                  </th>

                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    ROLE
                  </th>

                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    PACKAGE
                  </th>

                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    DEADLINE
                  </th>

                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    STATUS
                  </th>

                  <th className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]">
                    ACTION
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#fcfcfe]"
                  >
                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">
                      <div className="flex items-center gap-2.5">

                        <div className="w-8.25 h-8.25 grid place-items-center rounded-[9px] bg-[#f1edff] text-[#7c3aed] font-extrabold">
                          {(item.company || "?")
                            .slice(0, 1)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong className="block text-[#1d2939] text-xs">
                            {item.company || "Unknown company"}
                          </strong>

                          <small className="block text-[#98a2b3] mt-0.75 text-[9px]">
                            {item.sender || "Unknown sender"}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.role || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.package || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.deadline || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">
                      <StatusBadge
                        status={item.application_status}
                      />
                    </td>

                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">

                      <select
                        value={item.application_status}
                        onChange={(e) =>
                          updateStatus(
                            item.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="border border-[#dfe4ec] rounded-lg px-2 py-1.5 text-[10px] outline-none"
                      >
                        {APPLICATION_STATUSES.map(
                          (status) => (
                            <option
                              key={status}
                              value={status}
                            >
                              {prettyStatus(status)}
                            </option>
                          )
                        )}
                      </select>

                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>
    </div>
  );
}