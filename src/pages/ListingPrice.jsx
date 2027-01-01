import { listingPrice } from "../api/client";

export default function ListingPrice({ price, original, children }) {
  const current = listingPrice(price);
  if (!current) return null;
  const previous = listingPrice(original);
  return (
    <b className="listing-price">
      <span>
        {current}
        {children}
      </span>
      {previous && previous !== current && <s>{previous}</s>}
    </b>
  );
}
