import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Map, useMap } from "@vis.gl/react-google-maps";
import { placeStyles } from "../styles/placeMap";

export function PlaceMap({ theme, ...props }) {
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const dark = theme === "dark" || (theme === "system" && systemDark);
  return (
    <Map
      {...props}
      mapTypeId="roadmap"
      backgroundColor={dark ? "#14282d" : "#e9f2ed"}
      styles={dark ? placeStyles.dark : placeStyles.light}
      clickableIcons={false}
      disableDefaultUI
      zoomControl
    />
  );
}

// AdvancedMarker requires a cloud map ID. OverlayView keeps our pins interactive
// while using the locally styled roadmap.
export function MapPinOverlay({ position: { lat, lng }, children }) {
  const map = useMap();
  const [host] = useState(() => {
    const node = document.createElement("div");
    node.className = "listing-anchor";
    return node;
  });
  useEffect(() => {
    if (!map) return;
    const api = window.google.maps;
    const overlay = new api.OverlayView();
    const location = new api.LatLng(lat, lng);
    api.OverlayView.preventMapHitsFrom(host);
    overlay.onAdd = () => {
      overlay.getPanes().overlayMouseTarget.appendChild(host);
    };
    overlay.draw = () => {
      const point = overlay.getProjection().fromLatLngToDivPixel(location);
      if (point)
        host.style.setProperty(
          "transform",
          `translate(${point.x}px, ${point.y}px) translate(-50%,-100%)`,
        );
    };
    overlay.onRemove = () => host.remove();
    overlay.setMap(map);
    return () => overlay.setMap(null);
  }, [map, host, lat, lng]);
  return createPortal(children, host);
}
