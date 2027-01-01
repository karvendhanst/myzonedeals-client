import { QueryClient, useQuery } from "@tanstack/react-query";
import { preparePhotos } from "./uploadPhotos";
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
  const shopUpload = path === "/shops" || path.startsWith("/shops/");
  const upload = file && (shopUpload || path === "/publisher/listings");
  if (upload) {
    await preparePhotos(body, shopUpload ? "shopImage" : "images");
    if ((await new Response(body).blob()).size > 1000000)
      throw Error("Upload too large. Shorten the text or remove a photo.");
    signal ??= AbortSignal.timeout(60000);
  }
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
  }).catch((error) => {
    if (upload && error.name === "TimeoutError")
      throw Error(
        "The request timed out. Check your dashboard before retrying.",
      );
    if (upload && error instanceof TypeError)
      throw Error(
        "Upload interrupted. Check your connection and dashboard before retrying with smaller photos.",
      );
    throw error;
  });
  if (upload && res.status === 413)
    throw Error("Upload too large. Try smaller or fewer photos.");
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
