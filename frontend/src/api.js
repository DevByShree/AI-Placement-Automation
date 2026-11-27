const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export const getEmails = async () => {
  const response = await fetch(`${API_URL}/api/emails`);

  if (!response.ok) {
    throw new Error("Could not load placement records.");
  }

  return response.json();
};

export const updateEmailStatus = async (id, status) => {
  const response = await fetch(`${API_URL}/api/emails/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new Error(
      data.error || data.message || "Could not update status."
    );
  }

  return response.json();
};

export { API_URL };