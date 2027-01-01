import LimitedField from "../LimitedField";
import Description from "../Description";
import DescriptionField from "../DescriptionField";
import Dropdown from "../Dropdown";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Eye,
  FileText,
  ImagePlus,
  MapPin,
  Save,
  Store,
  X,
} from "lucide-react";
import { useData } from "../api/client";
import ListingPrice from "./ListingPrice";
import "../styles/compose.css";
function Fields({ names, defaults }) {
  return names.map(([name, label, type = "text", optional = false]) => (
    <label key={name}>
      {label}
      <input
        type={type}
        required={!optional}
        name={name}
        defaultValue={defaults?.[name]}
        min={type === "number" ? 0 : undefined}
        pattern={type === "tel" ? "[0-9]{10}" : undefined}
      />
    </label>
  ));
}

function ShopAddress({ values }) {
  const options = { staleTime: 3600000 };
  const countries = useData("/shop-locations", options);
  const country = countries.data?.find((c) => c.name === values.country);
  const path =
    "/shop-locations?country=" + encodeURIComponent(country?.code || "");
  const states = useData(path, { ...options, enabled: !!country });
  const state = states.data?.find((s) => s.name === values.state);
  const cities = useData(
    path + "&state=" + encodeURIComponent(state?.code || ""),
    { ...options, enabled: !!state },
  );
  const failed = [countries, states, cities].find((q) => q.error);
  const manual = values.city === "__other";
  return (
    <>
      <label>
        Country
        <Dropdown name="country" required value={values.country || ""}>
          <option value="">
            {countries.isPending ? "Loading countries..." : "Select country"}
          </option>
          {countries.data?.map((c) => (
            <option key={c.code}>{c.name}</option>
          ))}
        </Dropdown>
      </label>
      <label>
        State or region
        <Dropdown
          name="state"
          required
          disabled={!country || states.isFetching}
          key={values.country}
          value={values.state || ""}
        >
          <option value="">
            {states.isFetching ? "Loading states..." : "Select state or region"}
          </option>
          {states.data?.map((s) => (
            <option key={s.code}>{s.name}</option>
          ))}
          {country && states.data?.length === 0 && (
            <option value={country.name}>No listed subdivision</option>
          )}
          {values.state &&
            values.state !== country?.name &&
            !states.data?.some((s) => s.name === values.state) && (
              <option>{values.state}</option>
            )}
        </Dropdown>
      </label>
      <label>
        City
        <Dropdown
          name="city"
          required
          disabled={!values.state || cities.isFetching}
          key={values.country + "-" + values.state}
          value={values.city || ""}
        >
          <option value="">
            {cities.isFetching ? "Loading cities..." : "Select city"}
          </option>
          {cities.data?.map((city) => (
            <option key={city}>{city}</option>
          ))}
          {values.city && !manual && !cities.data?.includes(values.city) && (
            <option>{values.city}</option>
          )}
          {values.state && <option value="__other">Other city or town</option>}
        </Dropdown>
      </label>
      {manual && (
        <label>
          City or town name
          <LimitedField required name="town" maxLength={100} />
        </label>
      )}
      <label>
        Postal code
        <LimitedField
          name="pincode"
          defaultValue={values.pincode}
          required
          maxLength={country?.code === "IN" ? 6 : 16}
          pattern={country?.code === "IN" ? "[0-9]{6}" : undefined}
          inputMode={country?.code === "IN" ? "numeric" : "text"}
        />
      </label>
      {failed && (
        <div role="alert">
          Could not load address options.{" "}
          <button type="button" onClick={() => failed.refetch()}>
            Retry
          </button>
        </div>
      )}
    </>
  );
}
function ShopFields({ values }) {
  return (
    <>
      {" "}
      <Fields
        defaults={values}
        names={[
          ["name", "Shop name"],
          ["street", "Street"],
        ]}
      />
      <ShopAddress values={values} />
      <label>
        Business category
        <Dropdown name="category" defaultValue={values.category}>
          {[
            "Grocery",
            "Restaurant",
            "Pharmacy",
            "Electronics",
            "Clothing",
            "Bakery",
            "Salon & Spa",
            "Fitness",
            "Books & Stationery",
            "Jewellery",
            "Hardware",
            "Other",
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </Dropdown>
      </label>
    </>
  );
}
function OfferFields({ shops }) {
  return (
    <>
      {" "}
      <label>
        Shop
        <Dropdown name="shop">
          {shops.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </Dropdown>
      </label>
      <label>
        Offer type
        <Dropdown name="kind">
          {[
            "Discount",
            "Buy one get one",
            "Free gift",
            "Combo",
            "Happy hour",
            "Seasonal sale",
            "Clearance",
            "Limited time",
            "Opening offer",
            "Coupon",
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </Dropdown>
      </label>
    </>
  );
}

function PhotoInput({ limit, photos, setPhotos, shop }) {
  const [warning, warn] = useState("");
  const [dragging, drag] = useState(false);
  const urls = useRef(new Set());
  useEffect(() => {
    const active = urls.current;
    return () => active.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  function add(files) {
    drag(false);
    const batch = Array.from(files);
    if (shop && photos.length)
      return warn("Remove the current photo before choosing another.");
    if (batch.length + photos.length > limit)
      return warn("You can add up to " + limit + " photos.");
    if (
      batch.some(
        (f) =>
          !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
          f.size > 5 * 1024 * 1024,
      )
    )
      return warn("Choose JPG, PNG or WebP files up to 5 MB each.");
    warn("");
    setPhotos([
      ...photos,
      ...batch.map((file) => {
        const url = URL.createObjectURL(file);
        urls.current.add(url);
        return { file, url };
      }),
    ]);
  }
  function remove(photo) {
    URL.revokeObjectURL(photo.url);
    urls.current.delete(photo.url);
    setPhotos(photos.filter((p) => p !== photo));
    warn("");
  }
  return (
    <section className="bill-card compose-section">
      <div className="row">
        <h2>
          <ImagePlus />
          {shop ? "Shop photo" : "Photos"}
        </h2>
        <small>
          {photos.length} / {limit}
        </small>
      </div>
      <label
        className="compose-upload"
        data-drag={dragging}
        onDragOver={(e) => {
          e.preventDefault();
          drag(true);
        }}
        onDragLeave={() => drag(false)}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
      >
        <ImagePlus />
        <span>
          <b>{shop ? "Choose shop photo" : "Choose photos"}</b>{" "}
          {shop ? "or drop it here" : "or drop them here"}
        </span>
        <small>JPG, PNG or WebP · 5 MB each</small>
        <input
          type="file"
          multiple={!shop}
          aria-label={shop ? "Choose shop photo" : "Choose photos"}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {warning && <div role="alert">{warning}</div>}
      {!!photos.length && (
        <div className="compose-thumbs">
          {photos.map((photo, i) => (
            <div key={photo.url}>
              <button
                type="button"
                aria-label={"Use photo " + (i + 1) + " as cover"}
                aria-pressed={i === 0}
                onClick={() =>
                  setPhotos([photo, ...photos.filter((p) => p !== photo)])
                }
              >
                <img src={photo.url} alt="" />
                {i === 0 && <span>Cover</span>}
              </button>
              <button
                type="button"
                aria-label={"Remove photo " + (i + 1)}
                onClick={() => remove(photo)}
              >
                <X />
              </button>
            </div>
          ))}
        </div>
      )}
      {photos.length > 1 && <small>Select a photo to make it the cover.</small>}
    </section>
  );
}

export default function Compose({
  data,
  shop,
  editingShop,
  cancel,
  business,
  send,
  busy,
  error,
  locationFields,
}) {
  const {
    data: catalog,
    error: catalogError,
    refetch,
  } = useData("/marketplace/catalog", { enabled: !business });
  const [values, update] = useState(() =>
    editingShop
      ? {
          ...editingShop.address,
          name: editingShop.name,
          category: editingShop.category,
        }
      : {},
  );
  const [photos, setPhotos] = useState([]);
  const [dateError, setDateError] = useState("");
  const shops = data.shops.filter((s) => s.isVerified);
  const selected = shops.find((s) => s._id === values.shop) || shops[0];
  const category = values.category;
  const area = shop
    ? [values.street, values.city === "__other" ? values.town : values.city]
        .filter(Boolean)
        .join(", ")
    : business
      ? selected?.name
      : values.area;
  if (business && !shop && !shops.length)
    return (
      <div className="bill-card">
        Register a shop and wait for approval before creating an offer.
      </div>
    );
  function submit(e) {
    e.preventDefault();
    const payload = new FormData(e.currentTarget);
    if ((shop || !business) && !payload.has("lat")) {
      setDateError("The location picker is still loading. Please try again.");
      return;
    }
    setDateError("");
    if (shop) {
      if (
        !payload.get("country") ||
        !payload.get("state") ||
        !payload.get("city")
      ) {
        setDateError("Select a country, state or region, and city.");
        return;
      }
      if (payload.get("city") === "__other")
        payload.set("city", payload.get("town").trim());
      payload.delete("town");
      if (photos.length) payload.append("shopImage", photos[0].file);
    } else {
      if (
        !values.start ||
        !values.end ||
        values.end < values.start ||
        Date.parse(values.end + "T23:59:59.999+05:30") <= Date.now()
      ) {
        setDateError("Choose both dates in order, ending today or later.");
        return;
      }
      for (const photo of photos) payload.append("images", photo.file);
    }
    if (editingShop) send("/shops/" + editingShop._id + "/edit", payload);
    else send(shop ? "/shops" : "/publisher/listings", payload);
  }
  return (
    <form
      className="compose-form"
      onSubmit={submit}
      onChange={(e) => {
        const { name, value } = e.target;
        if (name)
          update((v) => ({
            ...v,
            [name]: value,
            ...(name === "country"
              ? { state: "", city: "", town: "" }
              : name === "state"
                ? { city: "", town: "" }
                : name === "city"
                  ? { town: "" }
                  : {}),
          }));
        if (name === "start" || name === "end") setDateError("");
      }}
    >
      <div className="compose-main">
        <section className="bill-card compose-section">
          <h2>
            {shop ? <Store /> : <FileText />}
            {shop
              ? "Shop details"
              : business
                ? "Offer details"
                : "Listing details"}
          </h2>
          {shop ? (
            <div className="compose-pair">
              <ShopFields values={values} />
            </div>
          ) : (
            <>
              <div className="compose-pair">
                {business ? (
                  <OfferFields shops={shops} />
                ) : (
                  <>
                    <label>
                      Category
                      <Dropdown required name="category" defaultValue="">
                        <option value="">Select a category</option>
                        {catalog?.categories.map((c) => (
                          <option key={c._id}>{c.name}</option>
                        ))}
                      </Dropdown>
                    </label>
                    <label>
                      Area and city
                      <LimitedField
                        name="area"
                        maxLength={180}
                        required
                        placeholder="Locality, city"
                      />
                    </label>
                  </>
                )}
              </div>
              {catalogError && (
                <div role="alert">
                  Categories are unavailable.{" "}
                  <button type="button" onClick={() => refetch()}>
                    Retry
                  </button>
                </div>
              )}
              <label>
                Title
                <LimitedField
                  name="title"
                  required
                  maxLength={120}
                  placeholder={
                    business
                      ? "Give your offer a title"
                      : "What are you listing?"
                  }
                />
              </label>
              <div className="compose-pair">
                {business && (
                  <label>
                    Original price (₹, optional)
                    <input name="original" min="0" type="number" />
                  </label>
                )}
                <label>
                  {category === "Rentals"
                    ? "Monthly rent"
                    : business
                      ? "Offer price"
                      : "Price"}{" "}
                  (₹, optional)
                  <input
                    type="number"
                    min="0"
                    name="price"
                    placeholder="Leave blank to hide"
                  />
                </label>
                {!business && <Contact />}
              </div>
              {business && <Contact />}
              <DescriptionField
                required
                onChange={(description) => update((v) => ({ ...v, description }))}
              />
              <label>
                {category === "Events"
                  ? "Venue"
                  : category === "Rentals"
                    ? "Property type and deposit"
                    : "Additional details"}{" "}
                (optional)
                <input name="details" />
              </label>
            </>
          )}
        </section>
        <PhotoInput
          photos={photos}
          setPhotos={setPhotos}
          shop={shop}
          limit={shop ? 1 : data.access.plan.images}
        />
        {!shop && (
          <section className="bill-card compose-section">
            <h2>
              <CalendarDays />
              Availability
            </h2>
            <div className="compose-pair">
              <Fields
                names={[
                  ["start", "Start", "date"],
                  ["end", "End", "date"],
                ]}
              />
            </div>
            <small>
              Both dates are required. Your post runs through the end of the
              selected day (IST).
            </small>
          </section>
        )}
        {(shop || !business) && (
          <section className="bill-card compose-section">
            <h2>
              <MapPin />
              Public location
            </h2>
            <Suspense fallback="Loading location…">{locationFields}</Suspense>
          </section>
        )}
      </div>
      <div className="compose-side">
        <section className="bill-card compose-section">
          <h2>
            <Eye />
            Live preview
          </h2>
          <div className="compose-cover">
            {photos.length || editingShop?.shopImage ? (
              <img
                alt="Cover preview"
                src={photos[0]?.url || editingShop.shopImage}
              />
            ) : (
              <>
                <ImagePlus />
                <span>{shop ? "Your shop photo" : "Your cover photo"}</span>
              </>
            )}
          </div>
          <div className="compose-summary">
            <span className="listing-category">
              {shop
                ? category || "Grocery"
                : business
                  ? values.kind || "Discount"
                  : category || "Category"}
            </span>
            <h3>
              {shop
                ? values.name || "Shop name"
                : values.title ||
                  (business ? "Your offer title" : "Your listing title")}
            </h3>
            <span className="listing-area">
              <MapPin />
              {area || "Area and city"}
            </span>
            <ListingPrice price={values.price} original={values.original}>
              {category === "Rentals" ? " / month" : ""}
            </ListingPrice>
            <Description text={values.description} compact />
          </div>
        </section>
        <div className="bill-card compose-section">
          <small>
            {editingShop
              ? "Changes apply to existing offers. Choose a new photo only if you want to replace the current one."
              : shop
                ? "Submit your shop details for verification."
                : "Only you can see your draft. Submit it from the dashboard when you’re ready."}
          </small>
          {(error || dateError) && (
            <div role="alert">{dateError || error?.message}</div>
          )}
          <button className="primary" disabled={busy}>
            <Save />
            {busy
              ? "Saving…"
              : editingShop
                ? "Save changes"
                : shop
                  ? "Request verification"
                  : "Save draft"}
          </button>
          {editingShop && (
            <button type="button" disabled={busy} onClick={cancel}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
function Contact() {
  return (
    <label>
      Public contact number
      <LimitedField
        name="contact"
        required
        type="tel"
        inputMode="numeric"
        pattern="[0-9]{10}"
        maxLength={10}
        placeholder="10-digit mobile number"
      />
    </label>
  );
}
