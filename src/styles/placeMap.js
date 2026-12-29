// Use the unstyled roadmap without a cloud map ID so these rules apply locally.
function placeMap(dark) {
  const land = dark ? "#172538" : "#f3f5f7";
  const ink = dark ? "#e2ebf6" : "#34455a";
  const road = dark ? "#2b3d54" : "#ffffff";
  const major = dark ? "#435b73" : "#c9d5e1";
  const water = dark ? "#113c52" : "#b8deee";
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
