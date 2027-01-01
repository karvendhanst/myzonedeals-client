import { categories, categoryColor } from "../categories";
import { useState } from "react";
import { MapPin, ArrowUpRight } from "lucide-react";
import ListingPrice from "./ListingPrice";
export default function ListingSummary({ item, showArrow = true }) {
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
        <ListingPrice price={item.price} original={item.original} />
      </div>
      {showArrow && <ArrowUpRight className="listing-arrow" />}
    </>
  );
}
