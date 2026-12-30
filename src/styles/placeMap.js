// Use the unstyled roadmap without a cloud map ID so these rules apply locally.
function placeMap(dark) {
  const land = dark ? "#14282d" : "#e9f2ed";
  const ink = dark ? "#e2ebf6" : "#264f50";
  const road = dark ? "#274247" : "#ffffff";
  const major = dark ? "#3c5a60" : "#f2dcaf";
  const water = dark ? "#124a5b" : "#abdfe5";
  return [
    { elementType: "geometry", stylers: [{ color: land }] },
    { elementType: "labels", stylers: [{ visibility: "off" }] },
    ...[
      "poi",
      "transit",
      "landscape.man_made",
      "administrative.land_parcel",
    ].map((featureType) => ({ featureType, stylers: [{ visibility: "off" }] })),
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: water }],
    },
    {
      featureType: "road",
      elementType: "geometry.fill",
      stylers: [{ color: road }],
    },
    {
      featureType: "road",
      elementType: "geometry.stroke",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry.fill",
      stylers: [{ color: major }],
    },
    {
      featureType: "administrative",
      elementType: "geometry",
      stylers: [{ visibility: "off" }],
    },
    ...["country", "province", "locality", "neighborhood"].flatMap((type) => {
      const featureType = "administrative." + type;
      return [
        {
          featureType,
          elementType: "labels.text",
          stylers: [{ visibility: "on" }],
        },
        {
          featureType,
          elementType: "labels.text.fill",
          stylers: [{ color: ink }],
        },
        {
          featureType,
          elementType: "labels.text.stroke",
          stylers: [{ color: land }, { weight: 3 }],
        },
      ];
    }),
  ];
}
export const placeStyles = { light: placeMap(false), dark: placeMap(true) };
