import { API_URL } from "./api";

export async function adminRequest(path, options = {}) {

  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/admin${path}`,
    {
      ...options,

      headers: {
        ...options.headers,
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (
    response.status === 401 ||
    response.status === 403
  ) {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("/login");

    throw new Error("Session expired or access denied");
  }

  const data = await response.json();

  if (!response.ok) {

    throw new Error(
      data.message || "Request failed"
    );
  }

  return data;
}