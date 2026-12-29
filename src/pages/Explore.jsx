import Detail from "./ListingDetail";
import MapFeedback from "./MapFeedback";
import { lookupPlace } from "../api/localities";
import { useQuery } from "@tanstack/react-query";
import { PlaceMap, MapPinOverlay } from "./PlaceMap";
import { readViewport, mapSearchPath } from "../api/mapSearch";
import { useState, useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { APIProvider, useMap } from "@vis.gl/react-google-maps";
import { ArrowUpRight, MapPin, LocateFixed, Search } from "lucide-react";
import { useData, listingPrice, locate } from "../api/client";
const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const colors = {
  Offers: 0,
  Rentals: 1,
  Events: 2,
  "Buy & Sell": 3,
  Services: 4,
  Jobs: 5,
  Vehicles: 6,
  Giveaways: 7,
};
const position = ([lng, lat]) => ({ lng, lat });
function ListingSummary({ item, showArrow = true }) {
  const price = listingPrice(item.price);
  return (
    <>
      <span className="listing-photo">
        {item.images?.[0] ? (
          <img loading="lazy" src={item.images[0]} alt="" />
        ) : (
          <MapPin />
        )}
      </span>
      <div className="listing-copy">
        <span className="listing-category">{item.category}</span>
        <h3>{item.title}</h3>
        {item.area && (
          <span className="listing-area">
            <MapPin />
            {item.area}
          </span>
        )}
        {price && <span className="listing-price">{price}</span>}
      </div>
      {showArrow && <ArrowUpRight className="listing-arrow" />}
    </>
  );
}
function Results({ items, active, highlight, showOnMap }) {
  return items.map((p) => {
    const coords = p.location?.coordinates;
    const canLocate =
      showOnMap && coords?.length === 2 && coords.every(Number.isFinite);
    return (
      <article
        className="listing-card"
        key={p._id}
        onMouseEnter={() => highlight(p._id)}
        onMouseLeave={() => highlight(null)}
        onFocus={() => highlight(p._id)}
        onBlur={() => highlight(null)}
      >
        <Link
          className="result"
          to={"/listing/" + p._id}
          data-active={active === p._id}
        >
          <ListingSummary item={p} showArrow={!canLocate} />
        </Link>
        {canLocate && (
          <button
            type="button"
            className="listing-locate"
            title="Show on map"
            aria-label={"Show " + p.title + " on map"}
            onClick={() => showOnMap(p)}
          >
            <LocateFixed />
          </button>
        )}
      </article>
    );
  });
}
function Pins({ pins, select, items, active, highlight }) {
  const [preview, setPreview] = useState(null);
  function show(event, pin) {
    const anchor = event.currentTarget.getBoundingClientRect();
    const bounds = map.getDiv().getBoundingClientRect();
    const width = Math.min(pin.n > 1 ? 206 : 248, bounds.width - 16);
    const center = anchor.left + anchor.width / 2;
    const left = Math.max(
      bounds.left + 8,
      Math.min(center - width / 2, bounds.right - width - 8),
    );
    setPreview({
      id: pin.id,
      style: {
        width,
        left: left - center,
        ...(anchor.top - bounds.top < 180
          ? { top: "100%" }
          : { bottom: "100%" }),
      },
    });
    highlight(pin.n === 1 ? pin.id : null);
  }
  function hide() {
    setPreview(null);
    highlight(null);
  }
  const map = useMap(),
    groups = {};
  for (const p of pins) {
    const k = p._id.join(",");
    if (groups[k]) groups[k].n += p.n;
    else groups[k] = { ...p };
  }
  return Object.values(groups).map((p) => {
    const pos = position(p.pos);
    const open = preview?.id === p.id;
    const item = open && items.find((item) => item._id === p.id);
    return (
      <MapPinOverlay key={p.id} position={pos}>
        <div
          className="pin-wrap"
          data-active={open || active === p.id}
          onMouseEnter={(e) => show(e, p)}
          onMouseLeave={hide}
          onFocus={(e) => {
            if (e.target.matches(":focus-visible")) show(e, p);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) hide();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
        >
          <button
            type="button"
            className="marker"
            aria-label={
              p.n > 1 ? p.n + " listings" : p.title || p.category + " listing"
            }
            style={{ background: "var(--c" + (colors[p.category] ?? 0) + ")" }}
            onClick={() => {
              hide();
              if (
                p.n > 1 &&
                map.getZoom() < 18 &&
                map.getBounds()?.contains(pos)
              ) {
                map.panTo(pos);
                map.setZoom(map.getZoom() + 3);
              } else select(p);
            }}
          >
            {p.n > 1 ? p.n : <MapPin aria-hidden="true" />}
          </button>
          {open && (
            <div className="pin-preview" style={preview.style}>
              {p.n > 1 ? (
                <div className="pin-count">
                  {p.n} listings &middot;{" "}
                  {map.getZoom() < 18 ? "Click to zoom in" : "Click to view"}
                </div>
              ) : (
                <Link className="result" to={"/listing/" + p.id}>
                  <ListingSummary item={item || p} />
                </Link>
              )}
            </div>
          )}
        </div>
      </MapPinOverlay>
    );
  });
}
export function LocationFields({ theme, coordinates }) {
  const [pos, set] = useState(() =>
      coordinates ? position(coordinates) : null,
    ),
    [msg, message] = useState("");
  return (
    <div className="stack">
      <div className="row">
        <small>
          Tap to set the public pin. For privacy, choose a nearby landmark.
        </small>
        <button type="button" onClick={() => locate(set, message)}>
          <LocateFixed /> Locate
        </button>
      </div>
      {msg}
      {key && (
        <APIProvider apiKey={key}>
          <div className="picker">
            <PlaceMap
              theme={theme}
              defaultCenter={
                coordinates
                  ? position(coordinates)
                  : { lat: 13.0827, lng: 80.2707 }
              }
              defaultZoom={11}
              gestureHandling="cooperative"
              onClick={(e) => set(e.detail.latLng)}
            >
              {pos && <Picked pos={pos} />}
            </PlaceMap>
          </div>
        </APIProvider>
      )}
      <div className="split">
        {["lat", "lng"].map((k) => (
          <label key={k}>
            {k === "lat" ? "Latitude" : "Longitude"}
            <input
              type="number"
              step="any"
              required
              name={k}
              value={pos?.[k] ?? ""}
              onChange={(e) =>
                set({
                  ...pos,
                  [k]: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            />
          </label>
        ))}
      </div>
    </div>
  );
}
function Picked({ pos }) {
  const map = useMap();
  useEffect(() => {
    if (map && Number.isFinite(pos.lat) && Number.isFinite(pos.lng))
      map.panTo(pos);
  }, [map, pos]);
  return Number.isFinite(pos.lat) && Number.isFinite(pos.lng) ? (
    <MapPinOverlay position={pos}>
      <MapPin className="chosen-pin" aria-label="Selected location" />
    </MapPinOverlay>
  ) : null;
}
export default function Explore({ theme }) {
  const { id } = useParams();
  const [params, setParams] = useSearchParams(),
    [bounds, setBounds] = useState({}),
    [list, setList] = useState(true),
    [active, highlight] = useState(null),
    [focused, setFocused] = useState(null),
    [selected, select] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const q = params.get("q") || "",
    category = params.get("category") || "",
    page = Number(params.get("page")) || 0;
  const [loaded, setLoaded] = useState(false);
  const [revision, recenter] = useState(0);
  const city = useQuery({
    queryKey: ["place", q, loaded],
    enabled: !!q && !id && !params.has("text"),
    queryFn: () => lookupPlace(q, loaded),
    staleTime: 300000,
    placeholderData: (previous, query) =>
      query?.queryKey[1] === q ? previous : undefined,
    retry: false,
  });
  const gps =
    params.has("lat") && params.has("lng")
      ? { lat: Number(params.get("lat")), lng: Number(params.get("lng")) }
      : null;
  const locality = params.has("text") ? null : city.data;
  const place = locality || gps;
  const targetKey = place ? [place.lat, place.lng, revision].join(":") : "";
  const area =
    place && bounds.key !== targetKey
      ? {
          west: place.lng - 0.07,
          east: place.lng + 0.07,
          north: place.lat + 0.05,
          south: place.lat - 0.05,
          zoom: 13,
        }
      : bounds.viewport;
  const globalSearch = !place && !params.has("local");
  const { data: catalog } = useData("/marketplace/catalog");
  const filters = {
    q: locality ? "" : q,
    category,
    page,
    viewport: globalSearch ? null : area,
  };
  const search = useData(mapSearchPath(filters), {
    enabled: !id && !(!loaded && city.isFetching && !params.has("text")),
    placeholderData: (previous) => previous,
  });
  const chosen = useData(mapSearchPath({ ...filters, cell: selected?._id }), {
    enabled: !!selected,
    // Keep the sidebar mounted while the selected map cell loads.
    placeholderData: (previous) => {
      if (!selected) return undefined;
      if (selected.n === 1) {
        const item = search.data?.items.find((p) => p._id === selected.id);
        if (item) return { items: [item], count: 1, more: false };
      }
      return previous ?? search.data;
    },
  });
  // A listing may name the locality but have its public pin outside the viewport.
  const outside = useData(mapSearchPath({ q, category, page }), {
    enabled:
      !!locality && !selected && !search.isFetching && search.data?.count === 0,
  });
  const showOutside =
    !!locality &&
    !selected &&
    !search.isFetching &&
    search.data?.count === 0 &&
    !!outside.data?.items?.length;
  const current = selected ? chosen : showOutside ? outside : search;
  const { data: results, error, isFetching } = current;
  const hasItems = !!results?.items?.length && !error;
  const items = results?.items;
  const points =
    globalSearch && !search.isPlaceholderData
      ? search.data?.pins?.map((p) => p.pos)
      : null;
  const first = points?.[0];
  const target = place
    ? { ...place, key: targetKey }
    : first && !search.isPlaceholderData
      ? {
          lat: first[1],
          lng: first[0],
          points,
          key: JSON.stringify([q, category, revision, first]),
        }
      : null;
  if (id) return <Detail id={id} />;
  function showOnMap(item) {
    clearTimeout(timer.current);
    setList(false);
    if (showOutside) update({ text: 1 });
    setFocused((previous) => ({
      ...position(item.location.coordinates),
      id: item._id,
      zoom: 17,
      key: "listing:" + item._id + ":" + ((previous?.revision || 0) + 1),
      revision: (previous?.revision || 0) + 1,
    }));
  }
  function update(changes) {
    setFocused(null);
    if (!Object.hasOwn(changes, "page")) select(null);
    const next = { ...Object.fromEntries(params), page: 0, ...changes };
    for (const k of Object.keys(next))
      if (next[k] === null || next[k] === "") delete next[k];
    setParams(next);
  }
  function change({ map }) {
    const viewport = readViewport(map);
    if (!viewport) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setBounds({ viewport, key: targetKey });
      select(null);
    }, 250);
  }
  return (
    <main className="explorer">
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          clearTimeout(timer.current);
          recenter((r) => r + 1);
          setList(false);
          update({
            q: e.currentTarget.elements.q.value.trim(),
            lat: null,
            lng: null,
            local: null,
            text: null,
          });
        }}
      >
        <div className="search">
          <Search />
          <input
            name="q"
            key={q}
            defaultValue={q}
            placeholder="Search locality or listing"
            aria-label="Search listings"
          />
          <button className="primary">Search</button>
        </div>
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => update({ category: e.target.value })}
        >
          <option value="">All categories</option>
          <option>Offers</option>
          {catalog?.categories.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() =>
            locate((p) => {
              setBounds({});
              recenter((r) => r + 1);
              setList(false);
              update({ ...p, q: null, local: null, text: null });
            }, alert)
          }
          aria-label="Use current location"
        >
          <LocateFixed />
        </button>
        {hasItems && (
          <button
            type="button"
            className="toggle"
            onClick={() => setList(!list)}
          >
            {list ? "Map" : "List"}
          </button>
        )}
        {locality && (
          <div className="areaLabel">
            <MapPin />
            <span>{locality.name}</span>
            <button type="button" onClick={() => update({ text: 1 })}>
              Search listings instead
            </button>
          </div>
        )}
      </form>
      <div
        className={
          "maplayout " +
          (!hasItems ? "fullmap showmap" : list ? "showlist" : "showmap")
        }
      >
        {hasItems && (
          <aside aria-busy={current.isPlaceholderData}>
            <div className="row results-heading">
              <h3>
                {results.count} {results.count === 1 ? "result" : "results"}
              </h3>
              {selected && (
                <button
                  className="plain"
                  onClick={() => {
                    select(null);
                    update({ page: 0 });
                  }}
                >
                  Show all
                </button>
              )}
            </div>
            {showOutside && (
              <p>
                These listings mention {q}, but their pins are outside this
                area.{" "}
                <button className="plain" onClick={() => update({ text: 1 })}>
                  Show saved locations
                </button>
              </p>
            )}
            <Results
              items={items}
              active={active ?? focused?.id}
              highlight={highlight}
              showOnMap={key && showOnMap}
            />
            <div className="row">
              {page > 0 && (
                <button onClick={() => update({ page: page - 1 })}>
                  Previous
                </button>
              )}
              {results?.more && (
                <button onClick={() => update({ page: page + 1 })}>Next</button>
              )}
            </div>
          </aside>
        )}
        <div className="canvas">
          <APIProvider apiKey={key || ""} onLoad={() => setLoaded(true)}>
            <MapFeedback
              target={focused ?? target}
              hasItems={hasItems}
              openList={() => setList(true)}
              theme={theme}
              change={change}
            >
              <Pins
                active={active ?? focused?.id}
                highlight={highlight}
                items={results?.items || []}
                pins={search.data?.pins || []}
                select={(p) => {
                  clearTimeout(timer.current);
                  update({ page: 0 });
                  select(p);
                  setList(true);
                }}
              />
            </MapFeedback>
          </APIProvider>
          {!hasItems && !!(error || q || category || selected || page > 0) && (
            <div className="mapNotice" role={error ? "alert" : "status"}>
              {isFetching || city.isFetching || outside.isFetching ? (
                "Searching this area..."
              ) : error ? (
                <>
                  <span>Listings are unavailable.</span>
                  <button onClick={() => current.refetch()}>Retry</button>
                </>
              ) : (
                <>
                  <span>
                    {locality
                      ? "No listings in this area yet."
                      : city.error
                        ? "Place lookup unavailable. No matching listings."
                        : "No matches here. Try a wider area."}
                  </span>
                  {(category || q || selected || page > 0) && (
                    <button
                      onClick={() => {
                        select(null);
                        setParams({});
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </>
              )}
            </div>
          )}
          {globalSearch && bounds.viewport && (
            <button className="areaBtn" onClick={() => update({ local: 1 })}>
              Search this area
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
