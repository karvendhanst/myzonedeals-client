import LimitedField from "../LimitedField";
import DescriptionField from "../DescriptionField";
import Analytics from "./Analytics";
import Dropdown from "../Dropdown";
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Eye,
  FileText,
  MapPin,
  MousePointerClick,
  Pencil,
  Plus,
  Search,
  Store,
} from "lucide-react";
import Compose from "./Compose";
import { date } from "../api/client";
import ListingPrice from "./ListingPrice";
import { AccountOverview, Invoices, Modal } from "./Billing";
import "../styles/dashboard.css";
const LocationFields = lazy(() =>
  import("./Explore").then((m) => ({ default: m.LocationFields })),
);
function EditLocation({ post, theme }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <label>
        Area and city
        <LimitedField
          name="area"
          required
          maxLength={180}
          defaultValue={post.area}
        />
      </label>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Discard pin change" : "Change map pin"}
      </button>
      {open && (
        <Suspense fallback="Loading location...">
          <LocationFields
            coordinates={post.location?.coordinates}
            theme={theme}
          />
        </Suspense>
      )}
    </>
  );
}
function inputDate(value) {
  return new Date(Date.parse(value) + 330 * 60000).toISOString().slice(0, 10);
}
function EditPost({ p, send, theme, busy, close }) {
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        send(
          "/publisher/listings/" + p._id + "/edit",
          Object.fromEntries(new FormData(e.currentTarget)),
          close,
        );
      }}
    >
      <label>
        Title
        <LimitedField
          required
          name="title"
          maxLength={120}
          defaultValue={p.title}
        />
      </label>
      <DescriptionField defaultValue={p.description} />
      <div className="compose-pair">
        {p.shop && (
          <label>
            Original price (₹, optional)
            <input
              name="original"
              type="number"
              min="0"
              defaultValue={p.original ?? ""}
            />
          </label>
        )}
        <label>
          {p.shop ? "Offer price" : "Price"} (₹, optional)
          <input name="price" type="number" min="0" defaultValue={p.price} />
        </label>
      </div>
      <div className="compose-pair">
        <label>
          Start (IST)
          <input
            required
            type="date"
            name="start"
            defaultValue={inputDate(p.start)}
          />
        </label>
        <label>
          End (IST)
          <input
            required
            type="date"
            name="end"
            defaultValue={inputDate(p.end)}
          />
        </label>
      </div>
      {!p.shop && <EditLocation key={p.updatedAt} post={p} theme={theme} />}
      <div className="line">
        <button className="primary" disabled={busy}>
          Save changes
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  );
}
function postStatus(p) {
  if (p.status === "archived") return "archived";
  if (new Date(p.end || p.validTill) < new Date()) return "expired";
  if (p.status && p.status !== "live") return p.status;
  if (p.isActive === false) return "inactive";
  if (new Date(p.start || p.validFrom) > new Date()) return "scheduled";
  return "live";
}

function DashboardPosts({ data, business, theme, send, mutation, editShop }) {
  const [query, search] = useState("");
  const [status, filter] = useState("");
  const [editing, edit] = useState(null);
  const [archive, confirmArchive] = useState(null);
  const posts = [...data.posts, ...data.legacy];
  const states = [...new Set(posts.map(postStatus))];
  const visible = posts.filter(
    (p) =>
      (!status || postStatus(p) === status) &&
      [p.title, p.category, p.area]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const noun = business ? "offers" : "listings";
  const busy = mutation.isPending;
  function reset() {
    filter("");
    search("");
  }
  return (
    <>
      {business && (
        <section className="dash-shops">
          <h2>My shops</h2>
          {data.shops.length === 0 && (
            <p>Register a shop to start publishing offers.</p>
          )}
          {data.shops.map((shop) => (
            <div className="bill-card row" key={shop._id}>
              <div className="line">
                {shop.shopImage ? (
                  <img className="shop-thumb" src={shop.shopImage} alt="" />
                ) : (
                  <Store />
                )}
                {shop.name}
              </div>
              <small
                className="post-state"
                data-state={shop.isVerified ? "live" : shop.status || "pending"}
              >
                {shop.isVerified
                  ? "Verified"
                  : shop.status || "Awaiting approval"}
              </small>
              <button disabled={busy} onClick={() => editShop(shop)}>
                <Pencil /> Edit shop
              </button>
            </div>
          ))}
        </section>
      )}
      <section className="dash-posts">
        <div className="row">
          <h2>
            My {noun} <span>{visible.length}</span>
          </h2>
          {posts.length > 0 && (
            <div className="dash-filters">
              <label className="invoice-search">
                <Search />
                <input
                  type="search"
                  aria-label={"Search " + noun}
                  placeholder={"Search " + noun}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <Dropdown
                aria-label="Filter by status"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All statuses</option>
                {[...new Set([...states, status].filter(Boolean))].map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </Dropdown>
            </div>
          )}
        </div>
        {!posts.length ? (
          <div className="bill-card dash-empty">
            <FileText />
            No {noun} yet. Save a draft to get started.
          </div>
        ) : !visible.length ? (
          <div className="bill-card dash-empty">
            No matching {noun}.
            <button className="plain" onClick={reset}>
              Clear filters
            </button>
          </div>
        ) : null}
        {visible.map((p) => {
          const state = postStatus(p);
          const photo = p.images?.[0]?.url || p.images?.[0];
          const end = p.end || p.validTill;
          return (
            <article className="bill-card dash-post" key={p._id}>
              <div className="dash-body">
                <div className="dash-photo">
                  {typeof photo === "string" && photo ? (
                    <img loading="lazy" src={photo} alt="" />
                  ) : (
                    <FileText />
                  )}
                </div>
                <div className="dash-info">
                  <div className="dash-labels">
                    <span className="post-state" data-state={state}>
                      {state}
                    </span>
                    {p.category || "Offers"}
                    <ListingPrice
                      price={p.status ? p.price : p.dealPrice}
                      original={p.status ? p.original : p.price}
                    />
                  </div>
                  <h3>{p.title}</h3>
                  <div className="dash-meta">
                    {p.area && (
                      <span>
                        <MapPin />
                        {p.area}
                      </span>
                    )}
                    {end && (
                      <span>
                        <CalendarDays />
                        {state === "expired" ? "Ended" : "Ends"} {date(end)}
                      </span>
                    )}
                  </div>
                  {p.reason && <small>{p.reason}</small>}
                </div>
                <div className="dash-activity">
                  {p.shopId ? (
                    <small>Engagement untracked</small>
                  ) : (
                    <>
                      <span>
                        <Eye />
                        {p.views || 0} views
                      </span>
                      <span>
                        <MousePointerClick />
                        {p.contacts || 0} contact clicks
                      </span>
                    </>
                  )}
                </div>
                <div className="dash-actions">
                  {state === "live" && (
                    <Link className="btn" to={"/listing/" + p._id}>
                      View listing <ArrowUpRight />
                    </Link>
                  )}
                  {["draft", "archived", "rejected"].includes(p.status) && (
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() =>
                        send("/publisher/listings/" + p._id + "/publish")
                      }
                    >
                      Submit for publication
                    </button>
                  )}
                  {p.status && (
                    <button
                      aria-expanded={editing === p._id}
                      onClick={() => edit(editing === p._id ? null : p._id)}
                    >
                      <Pencil />
                      Edit
                    </button>
                  )}
                  {p.status !== "archived" && (
                    <button
                      disabled={busy}
                      aria-label={"Archive " + p.title}
                      title="Archive"
                      onClick={() => {
                        mutation.reset();
                        confirmArchive(p);
                      }}
                    >
                      <Archive />
                    </button>
                  )}
                </div>
              </div>
              {editing === p._id && (
                <Suspense fallback={<p role="status">Loading editor…</p>}>
                  <EditPost
                    p={p}
                    send={send}
                    theme={theme}
                    busy={busy}
                    close={() => edit(null)}
                  />
                </Suspense>
              )}
            </article>
          );
        })}
      </section>
      {archive && (
        <Modal
          title={business ? "Archive offer?" : "Archive listing?"}
          close={() => confirmArchive(null)}
        >
          <p>{archive.title}</p>
          <small>
            {archive.status
              ? "This listing will be removed from public results."
              : "This older offer will be removed from your dashboard and public results."}
          </small>
          <div className="line">
            <button onClick={() => confirmArchive(null)}>Cancel</button>
            <button
              className="primary"
              disabled={busy}
              onClick={() =>
                send(
                  (archive.status ? "/publisher/listings/" : "/deals/") +
                    archive._id +
                    "/archive",
                  {},
                  () => {
                    confirmArchive(null);
                    edit(null);
                  },
                )
              }
            >
              Confirm archive
            </button>
          </div>
          {mutation.error && <div role="alert">{mutation.error.message}</div>}
        </Modal>
      )}
    </>
  );
}
export default function Dashboard({
  user,
  data,
  theme,
  send,
  mutation,
  business,
  tab,
  set,
}) {
  const overview = tab === "Overview";
  const [selectedShop, selectShop] = useState(null);
  const editingShop = tab === "Edit shop" ? selectedShop : null;
  function navigateTo(next) {
    mutation.reset();
    set(next);
  }
  return (
    <main className="wrap billing-page publisher-page">
      <div className="row bill-heading">
        <div>
          <small className="workspace-label">
            {business ? "Business" : "Individual"} workspace
          </small>
          <h1>{overview ? "Dashboard" : tab}</h1>
        </div>
        <div className="line actions">
          {overview ? (
            <>
              {business &&
                data.shops.filter((s) => s.status !== "rejected").length <
                  data.access.plan.shops && (
                  <button onClick={() => navigateTo("Register shop")}>
                    <Store />
                    Register shop
                  </button>
                )}
              <button
                className="primary"
                onClick={() =>
                  navigateTo(business ? "Create offer" : "Create listing")
                }
              >
                <Plus />
                {business ? "Create offer" : "Create listing"}
              </button>
            </>
          ) : (
            <button className="plain" onClick={() => navigateTo("Overview")}>
              <ArrowLeft />
              Overview
            </button>
          )}
        </div>
      </div>
      {overview ? (
        <>
          <AccountOverview
            user={user}
            access={data.access}
            active={
              [...data.posts, ...data.legacy].filter(
                (p) => postStatus(p) === "live",
              ).length
            }
            send={send}
            mutation={mutation}
          />
          {data.invoices?.length > 0 && <Invoices items={data.invoices} />}
          <DashboardPosts
            editShop={(shop) => {
              selectShop(shop);
              navigateTo("Edit shop");
              window.scrollTo(0, 0);
            }}
            data={data}
            theme={theme}
            business={business}
            send={send}
            mutation={mutation}
          />
          <Analytics data={data} business={business} postStatus={postStatus} />
        </>
      ) : (
        <Suspense fallback={<p role="status">Loading editor…</p>}>
          <Compose
            locationFields={
              <LocationFields
                theme={theme}
                coordinates={editingShop?.location?.coordinates}
              />
            }
            error={mutation.error}
            key={tab}
            data={data}
            shop={tab === "Register shop" || !!editingShop}
            editingShop={editingShop}
            cancel={() => navigateTo("Overview")}
            business={business}
            busy={mutation.isPending}
            send={send}
          />
        </Suspense>
      )}
    </main>
  );
}
