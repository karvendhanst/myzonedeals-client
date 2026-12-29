const normalize = (value) =>
  value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
const aliases = {
  kattuputhur: "kattupputtur",
  bangalore: "bengaluru",
  trichy: "tiruchirappalli",
  madras: "chennai",
  bombay: "mumbai",
  calcutta: "kolkata",
  நாமக்கல்: "namakkal",
  சென்னை: "chennai",
};
let index;
export async function localCity(query) {
  const key = normalize(query);
  if (!key) return null;
  if (!index) {
    const { default: rows } = await import("./cities.json");
    index = new Map();
    for (const [name, state, lat, lng] of rows) {
      const place = { name: name + ", " + state, lat, lng };
      const city = normalize(name);
      index.set(city, index.has(city) ? null : place);
      index.set(city + ", " + state.toLowerCase(), place);
    }
  }
  return index.get(Object.hasOwn(aliases, key) ? aliases[key] : key) || null;
}

export async function lookupPlace(query, loaded) {
  const local = await localCity(query);
  if (local) return local;
  if (!loaded || !window.google?.maps) return null;
  const { Geocoder } = await window.google.maps.importLibrary("geocoding");
  const { results } = await new Geocoder().geocode({
    address: query,
    componentRestrictions: { country: "IN" },
    fulfillOnZeroResults: true,
  });
  const match = results.find((r) =>
    r.types.some((t) =>
      /^(locality|postal_code|sublocality|neighborhood|administrative_area|route)/.test(
        t,
      ),
    ),
  );
  return match
    ? { ...match.geometry.location.toJSON(), name: match.formatted_address }
    : null;
}
