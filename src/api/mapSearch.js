// The maps library provides the map instance on idle, but no camera detail.
export function readViewport(map) {
  const bounds = map.getBounds()?.toJSON();
  const zoom = map.getZoom();
  if (!bounds || !Number.isFinite(zoom)) return null;
  const { west, south, east, north } = bounds;
  if (![west, south, east, north].every(Number.isFinite)) return null;
  return { west, south, east, north, zoom };
}

export function mapSearchPath({ q, category, page, viewport, cell }) {
  const params = new URLSearchParams();
  if (cell) {
    params.set("cell", cell.join(","));
    params.set("zoom", String(viewport?.zoom ?? 14));
  } else if (viewport) {
    for (const [key, value] of Object.entries(viewport)) {
      if (Number.isFinite(value)) params.set(key, String(value));
    }
  }
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (Number.isSafeInteger(page) && page > 0) params.set("page", String(page));
  return "/listings/map" + (params.size ? "?" + params : "");
}
