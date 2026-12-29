import { useEffect, useRef, useState } from "react";
import { useMap, useApiLoadingStatus } from "@vis.gl/react-google-maps";
import { MapPinned } from "lucide-react";
import { PlaceMap } from "./PlaceMap";
import "../styles/mapFeedback.css";

function Focus({ target }) {
  const map = useMap();
  const last = useRef(null);
  const key = target?.key;
  const zoom = target?.zoom ?? 13;
  const points = target?.points;
  const lat = target?.lat,
    lng = target?.lng;
  useEffect(() => {
    if (!map || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      last.current = null;
      return;
    }
    if (last.current === key) return;
    last.current = key;
    if (points?.length > 1) {
      const bounds = new window.google.maps.LatLngBounds();
      for (const [x, y] of points) bounds.extend({ lat: y, lng: x });
      if (!bounds.getNorthEast().equals(bounds.getSouthWest())) {
        map.fitBounds(bounds, 55);
        return;
      }
    }
    map.moveCamera({ center: { lat, lng }, zoom });
  }, [map, lat, lng, key, points, zoom]);
  return null;
}

export default function MapFeedback({
  theme,
  target,
  change,
  children,
  hasItems,
  openList,
}) {
  const status = useApiLoadingStatus();
  const failed =
    !import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    ["FAILED", "AUTH_FAILURE"].includes(status);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [started, setStarted] = useState(false);
  const delay = useRef();
  useEffect(() => () => clearTimeout(delay.current), []);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), 6500);
    return () => clearTimeout(timer);
  }, [loading]);
  function moving() {
    if (!started) return;
    clearTimeout(delay.current);
    delay.current = setTimeout(() => setLoading(true), 450);
  }
  function ready() {
    clearTimeout(delay.current);
    setStarted(true);
    setLoading(false);
    setSlow(false);
  }
  return (
    <>
      {!failed && (
        <PlaceMap
          theme={theme}
          defaultZoom={13}
          defaultCenter={
            target
              ? { lat: target.lat, lng: target.lng }
              : { lat: 13.0827, lng: 80.2707 }
          }
          gestureHandling="greedy"
          onIdle={change}
          onTilesLoaded={ready}
          onCenterChanged={moving}
          onZoomChanged={moving}
        >
          <Focus target={target} />
          {children}
        </PlaceMap>
      )}
      {(loading || failed) && (
        <div
          className={"mapProgress " + (failed ? "failed" : "")}
          role="status"
          aria-live="polite"
        >
          <MapPinned />
          <span>
            {failed
              ? "Map unavailable"
              : slow
                ? "Map is taking longer to load"
                : started
                  ? "Updating map…"
                  : "Loading map…"}
          </span>
          {(failed || slow) && hasItems && (
            <button type="button" className="toggle" onClick={openList}>
              View list
            </button>
          )}
          {(failed || slow) && (
            <button type="button" onClick={() => location.reload()}>
              Reload
            </button>
          )}
        </div>
      )}
    </>
  );
}
