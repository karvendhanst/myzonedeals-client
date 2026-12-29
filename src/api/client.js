import { QueryClient, useQuery } from "@tanstack/react-query";
const root = import.meta.env.DEV
  ? ""
  : (import.meta.env.VITE_MZDSERVER_BASE_URL || "")
      .replace(/\/+$/, "")
      .replace(/\/(api|myzonedeals\/v1)$/, "");
export const base = root + "/myzonedeals/v1";
export const cache = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 15000 },
    mutations: { retry: false },
  },
});
export async function api(path, body, signal) {
  const file = body instanceof FormData;
  const res = await fetch(base + path, {
    signal,
    credentials: "include",
    method: body ? "POST" : "GET",
    headers: body
      ? {
          "X-MZD": "1",
          ...(!file ? { "Content-Type": "application/json" } : {}),
        }
      : {},
    body: file ? body : JSON.stringify(body),
  });
  const result = await res.json().catch(() => null);
  if (!result) throw Error("Service unavailable. Please retry.");
  if (!res.ok) {
    if (res.status === 401 && path !== "/auth/login")
      cache.setQueryData(["/auth/me"], { user: null });
    throw Error(result.message);
  }
  return result;
}
export const useData = (path, options = {}) =>
  useQuery({
    queryKey: [path],
    queryFn: ({ signal }) => api(path, undefined, signal),
    ...options,
  });
export const dashboard = (user) =>
  user?.role === "superadmin"
    ? "/admin"
    : user?.role === "shop_owner"
      ? "/business"
      : "/individual";
export const date = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const rupees = (value) =>
  value == null ? "" : "₹" + Number(value).toLocaleString("en-IN");
export const listingPrice = (value) =>
  Number.isFinite(Number(value)) && Number(value) > 0 ? rupees(value) : "";
export function locate(success, fail) {
  if (!navigator.geolocation) return fail("Select a location manually.");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => success({ lat: coords.latitude, lng: coords.longitude }),
    () => fail("Location unavailable. Choose an area manually."),
    { timeout: 8000 },
  );
}
