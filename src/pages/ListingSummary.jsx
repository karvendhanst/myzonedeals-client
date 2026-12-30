import { categories, categoryColor } from "../categories";
import { useState } from "react";
import { MapPin, ArrowUpRight } from "lucide-react";
import { listingPrice } from "../api/client";
export default function ListingSummary({ item, showArrow = true }) {
  const price = listingPrice(item.price);
  const photo = item.images?.[0];
  const [failed, setFailed] = useState(null);
  const Symbol =
    categories.find(([name]) => name === item.category)?.[1] || MapPin;
  const palette = { "--category": categoryColor(item.category) };
  return (
    <>
      <span className="listing-photo" style={palette}>
        {photo && failed !== photo ? (
          <img
            loading="lazy"
            src={photo}
            onError={() => setFailed(photo)}
            alt=""
          />
        ) : (
          <Symbol />
        )}
      </span>
      <div className="listing-copy">
        <span className="listing-category" style={palette}>
          {item.category}
        </span>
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
