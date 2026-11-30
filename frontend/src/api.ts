import type {
  ApplicationStatus,
  EmailsResponse,
  UpdateStatusResponse,
} from "./type";

const API_URL: string =
  (import.meta as ImportMeta & { env: { VITE_API_URL?: string } }).env
    .VITE_API_URL ?? "";

// Backend ke camelCase keys ko frontend ke snake_case keys mein badalta hai
function mapEmail(raw: any) {
  return {
    ...raw,
    application_status: raw.application_status ?? raw.applicationStatus ?? "NOT_APPLIED",
    email_type: raw.email_type ?? raw.emailType,
    application_url: raw.application_url ?? raw.applicationUrl,
    received_at: raw.received_at ?? raw.receivedAt,
    created_at: raw.created_at ?? raw.createdAt,
  };
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      `Server ne JSON nahi bheja (status ${response.status}). Response: ${text.slice(0, 80)}`
    );
  }
}

export const getEmails = async (): Promise<EmailsResponse> => {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/emails`);
  } catch (err) {
    console.error("NETWORK ERROR:", err);
    throw new Error("Backend se connect nahi ho paya.");
  }

  if (!response.ok) {
    throw new Error(`Could not load placement records. (status ${response.status})`);
  }

  const data: any = await parseJson<any>(response);
  const list = Array.isArray(data) ? data : data.emails || [];

  return { ...(Array.isArray(data) ? {} : data), emails: list.map(mapEmail) } as EmailsResponse;
};

export const updateEmailStatus = async (
  id: number,
  status: ApplicationStatus
): Promise<UpdateStatusResponse> => {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/emails/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    console.error("NETWORK ERROR:", err);
    throw new Error("Backend se connect nahi ho paya.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(
      data.error || data.message || `Could not update status. (status ${response.status})`
    );
  }

  return parseJson<UpdateStatusResponse>(response);
};

export { API_URL };