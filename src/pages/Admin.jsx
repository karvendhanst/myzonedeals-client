import { createElement, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CircleCheck,
  ClipboardCheck,
  CreditCard,
  FileText,
  Headphones,
  History,
  Layers,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Tags,
  Users,
  Wallet,
} from "lucide-react";
import { date, rupees, useData } from "../api/client";
import { Invoices, Modal, ProfileForm } from "./Billing";
import "../styles/admin.css";

const sections = [
  ["Review", ClipboardCheck],
  ["Users", Users],
  ["Shops", Store],
  ["Listings", FileText],
  ["Plans", Layers],
  ["Categories", Tags],
  ["Finance", Wallet],
  ["Support", Headphones],
  ["Audit", History],
];
const roles = {
  individual: "Individual",
  shop_owner: "Business owner",
  superadmin: "Superadmin",
};
const fields = {
  price: "Monthly price (INR)",
  days: "Trial days",
  posts: "Posts",
  images: "Images per post",
  shops: "Shop slots",
};
const paid = (u) => new Date(u.paidUntil) > new Date();
function statusOf(type, item) {
  switch (type) {
    case "Users":
      return item.suspended ? "Suspended" : "Active";
    case "Shops":
      return item.isVerified ? "Verified" : item.status || "Pending";
    case "Listings":
      return item.status || "Legacy offer";
    case "Plans":
      return roles[item.role];
    case "Support":
      return item.closed ? "Resolved" : "Open";
    case "Categories":
      return item.enabled ? "Enabled" : "Disabled";
    case "Audit":
      return item.action.split(" ")[0];
  }
}
function entry(type, item) {
  const status = statusOf(type, item) || "Unknown";
  const text = [
    item.name,
    item.email,
    item.title,
    item.description,
    item.area,
    item.address?.city,
    item.address?.street,
    item.subject,
    item.message,
    item.action,
    item._id,
    roles[item.role],
    item.plan?.name,
    status,
  ]
    .join(" ")
    .toLowerCase();
  return { type, item, status, text };
}

function Record({ record, open, run }) {
  const { type, item: p, status } = record;
  const badge = (
    <span className="admin-badge" data-status={status.toLowerCase()}>
      {status}
    </span>
  );
  const action = (title, path, body, detail, reason = false) =>
    open({ title, path, body, detail, reason });
  if (type === "Users") {
    const label = p.suspended ? "Restore" : "Suspend";
    return (
      <article className="admin-record">
        <div>
          <h3>
            {p.name} {badge}
          </h3>
          <small>{p.email}</small>
          <small>
            {[
              roles[p.role],
              p.plan?.name,
              (p.used || 0) + " posts used",
              p.paidUntil && "Paid until " + date(p.paidUntil),
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </div>
        {p.role !== "superadmin" && (
          <button
            onClick={() =>
              action(
                label + " account",
                "/admin/user/" + p._id,
                { suspend: !p.suspended },
                p.email +
                  (p.suspended
                    ? " will regain account access. Archived listings will remain archived."
                    : " will lose access. Live listings will be archived and existing deals deactivated."),
              )
            }
          >
            {label}
          </button>
        )}
      </article>
    );
  }
  if (type === "Shops")
    return (
      <article className="admin-record">
        <div>
          <h3>
            {p.name} {badge}
          </h3>
          <small>
            {[
              p.address?.street,

              p.address?.city,
              p.address?.state,
              p.address?.country,
              p.address?.pincode,
            ]
              .filter(Boolean)
              .join(", ")}
          </small>
        </div>
        {p.shopImage && (
          <div className="admin-photos">
            <button
              aria-label="View shop photo"
              onClick={() => open({ title: p.name, photo: p.shopImage })}
            >
              <img src={p.shopImage} alt="" />
            </button>
          </div>
        )}
        {!p.isVerified && (
          <div className="line actions">
            <button
              className="primary"
              onClick={() =>
                action(
                  "Approve shop",
                  "/admin/shop/" + p._id,
                  { approve: true },
                  p.name,
                )
              }
            >
              <Check />
              Approve shop
            </button>
            {p.status !== "rejected" && (
              <button
                onClick={() =>
                  action(
                    "Reject shop",
                    "/admin/shop/" + p._id,
                    { approve: false },
                    p.name,
                  )
                }
              >
                Reject
              </button>
            )}
          </div>
        )}
      </article>
    );
  if (type === "Listings")
    return (
      <article className="admin-record admin-listing">
        <div>
          <h3>
            {p.title} {badge}{" "}
            {p.reports > 0 && (
              <span className="admin-badge" data-status="reported">
                {p.reports} {p.reports === 1 ? "report" : "reports"}
              </span>
            )}
          </h3>
          <small>{[p.category, p.area].filter(Boolean).join(" · ")}</small>
        </div>
        <p>{p.description}</p>
        {p.reason && <small>Reason: {p.reason}</small>}
        {!!p.images?.length && (
          <div className="admin-photos">
            {p.images.map((photo, i) => (
              <button
                key={i}
                aria-label={"Enlarge photo " + (i + 1)}
                onClick={() =>
                  open({ title: p.title, photo: photo.url || photo })
                }
              >
                <img src={photo.url || photo} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className="line actions">
          {p.status === "pending" && (
            <button
              className="primary"
              onClick={() =>
                action(
                  "Approve listing",
                  "/admin/approve/" + p._id,
                  {},
                  p.title + " will be submitted for publication.",
                )
              }
            >
              <Check />
              Approve listing
            </button>
          )}
          <button
            onClick={() =>
              action(
                "Remove listing",
                "/admin/" + (p.status ? "reject" : "legacy") + "/" + p._id,
                {},
                p.status
                  ? p.title
                  : "This permanently removes the older offer " + p.title + ".",
                true,
              )
            }
          >
            Remove
          </button>
        </div>
      </article>
    );
  if (type === "Categories")
    return (
      <article className="admin-record">
        <h3>
          {p.name} {badge}
        </h3>
        <button
          onClick={() =>
            action(
              (p.enabled ? "Disable" : "Enable") + " category",
              "/admin/category/" + p._id,
              { name: p.name, enabled: !p.enabled },
              p.name,
            )
          }
        >
          {p.enabled ? "Disable" : "Enable"}
        </button>
      </article>
    );
  if (type === "Support")
    return (
      <article className="admin-record admin-listing">
        <div>
          <h3>
            {p.subject} {badge}
          </h3>
          <small>
            {date(p.createdAt)} · {p._id}
          </small>
        </div>
        <p className="ticketText">{p.message}</p>
        <div className="row">
          <a
            href={
              "mailto:" +
              encodeURIComponent(p.email) +
              "?subject=MyZoneDeals%20" +
              p._id
            }
          >
            {p.email}
          </a>
          <button
            onClick={() => run("/admin/ticket/" + p._id, { closed: !p.closed })}
          >
            {p.closed ? "Reopen" : "Mark resolved"}
          </button>
        </div>
      </article>
    );
  if (type === "Audit")
    return (
      <article className="admin-record">
        <div>
          {p.action}
          <small>Actor · {p.actor}</small>
        </div>
        <small>{date(p.date)}</small>
      </article>
    );
  if (type === "Plans")
    return (
      <article className="admin-record">
        <div>
          <h3>
            {p.name} {badge}
          </h3>
          <small>
            {[
              p.price ? rupees(p.price) + " / month" : p.days + " days free",
              p.posts + " posts",
              p.images + " images per post",
              p.shops && p.shops + " shop slots",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </div>
        <button onClick={() => open({ title: "Edit " + p.name, plan: p })}>
          <Pencil />
          Edit plan
        </button>
      </article>
    );
}

function AdminDialog({ dialog, close, user, run, busy, error }) {
  const { title, plan, photo } = dialog;
  return (
    <Modal title={title} close={close}>
      {photo ? (
        <img className="admin-full-photo" alt={title} src={photo} />
      ) : dialog.profile ? (
        <ProfileForm user={user} busy={busy} send={run} />
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const values = Object.fromEntries(new FormData(e.currentTarget));
            if (plan)
              return run("/admin/plan/" + plan._id, {
                days: plan.days,
                ...values,
              });
            if (dialog.category)
              return run("/admin/category/new", {
                name: values.category.trim(),
                enabled: true,
              });
            run(dialog.path, { ...dialog.body, ...values });
          }}
        >
          {plan ? (
            <>
              <small>{roles[plan.role]} · Changes apply to new plans.</small>
              <div className="split">
                {[
                  plan.price ? "price" : "days",
                  "posts",
                  "images",
                  ...(plan.shops ? ["shops"] : []),
                ].map((k) => (
                  <label key={k}>
                    {fields[k]}
                    <input
                      type="number"
                      name={k}
                      required
                      min="1"
                      max={k === "images" ? 10 : undefined}
                      defaultValue={plan[k]}
                    />
                  </label>
                ))}
              </div>
            </>
          ) : dialog.category ? (
            <label>
              Category name
              <input required name="category" pattern=".*\S.*" />
            </label>
          ) : (
            <p>{dialog.detail}</p>
          )}
          {dialog.reason && (
            <label>
              Reason for removal
              <input name="reason" required pattern=".*\S.*" />
            </label>
          )}
          <div className="admin-confirm">
            <button type="button" disabled={busy} onClick={close}>
              Cancel
            </button>
            <button className="primary" disabled={busy}>
              {busy
                ? "Saving…"
                : plan
                  ? "Update for new plans"
                  : dialog.category
                    ? "Add category"
                    : "Confirm"}
            </button>
          </div>
        </form>
      )}
      {error && <div role="alert">{error.message}</div>}
    </Modal>
  );
}

export default function Admin({
  user,
  data,
  send,
  mutation,
  refresh,
  refreshing,
  loadError,
}) {
  const [section, setSection] = useState("Review");
  const [query, search] = useState("");
  const [filter, select] = useState("");
  const [limit, show] = useState(10);
  const [dialog, openDialog] = useState(null);
  const {
    users,
    shops,
    posts,
    legacy,
    invoices,
    categories,
    tickets = [],
    logs,
  } = data;
  const catalog = useData("/marketplace/catalog", {
    enabled: section === "Plans",
  });
  const subscribers = users.filter(paid);
  const waiting = shops.filter((s) => !s.isVerified && s.status !== "rejected");
  const listings = [...posts, ...legacy];
  const flagged = listings.filter(
    (p) => p.status === "pending" || (p.reports > 0 && p.status !== "rejected"),
  );
  const queue = waiting.length + flagged.length;
  const unresolved = tickets.filter((t) => !t.closed).length;
  const records = {
    Users: users,
    Shops: shops,
    Listings: listings,
    Plans: catalog.data?.plans || [],
    Categories: categories,
    Support: tickets,
    Audit: logs,
  };
  const rows =
    section === "Review"
      ? [
          ...waiting.map((s) => entry("Shops", s)),
          ...flagged.map((p) => entry("Listings", p)),
        ]
      : (records[section] || []).map((p) => entry(section, p));
  const filters =
    section === "Review"
      ? ["Shops", "Listings"]
      : section === "Users"
        ? ["Active", "Suspended", "Paid", "Renewing"]
        : [...new Set(rows.map((row) => row.status))];
  const term = query.trim().toLowerCase();
  const matches = rows.filter(({ type, status, text, item }) => {
    if (!text.includes(term)) return false;
    if (!filter) return true;
    if (section === "Review") return filter === type;
    if (section === "Users" && ["Paid", "Renewing"].includes(filter))
      return paid(item) && (filter === "Paid" || !item.cancelled);
    return status === filter;
  });
  const busy = mutation.isPending;
  function go(name, value = "") {
    if (busy) return;
    setSection(name);
    select(value);
    search("");
    show(10);
    mutation.reset();
  }
  function open(value) {
    if (!busy) {
      mutation.reset();
      openDialog(value);
    }
  }
  function run(path, body) {
    if (busy) return;
    send(path, body, () => {
      openDialog(null);
      if (path === "/auth/logout-all") location.assign("/login");
      if (path === "/admin/category/new") {
        search("");
        select("");
      }
    });
  }
  const metrics = [
    ["Accounts", users.length, Users, "Users"],
    ["Paid plans", subscribers.length, CreditCard, "Users", "Paid"],
    [
      "Renewing monthly",
      rupees(
        subscribers.reduce(
          (n, u) => n + (u.cancelled ? 0 : u.plan?.price || 0),
          0,
        ),
      ),
      RefreshCw,
      "Users",
      "Renewing",
    ],
    [
      "Payments less refunds",
      rupees(
        invoices.reduce((n, i) => n + i.amount - (i.refunded || 0), 0) / 100,
      ),
      Wallet,
      "Finance",
    ],
  ];
  return (
    <main className="wrap admin-page">
      <div className="row admin-top">
        <h1 className="line">
          <ShieldCheck />
          Admin dashboard
        </h1>
        <div className="line actions">
          <button
            disabled={refreshing || busy}
            onClick={() => {
              refresh();
              if (section === "Plans") catalog.refetch();
            }}
          >
            <RefreshCw />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
          <button
            onClick={() => open({ profile: true, title: "Account profile" })}
          >
            <Pencil />
            {user.name}
          </button>
          <button
            aria-label="Sign out everywhere"
            title="Sign out everywhere"
            onClick={() =>
              open({
                title: "Sign out everywhere?",
                path: "/auth/logout-all",
                detail:
                  "This signs you out on all devices, including this one.",
              })
            }
          >
            <LogOut />
          </button>
        </div>
      </div>
      <section
        className="admin-metrics"
        aria-label="Account and billing overview"
      >
        {metrics.map(([label, value, Icon, to, status]) => {
          const symbol = createElement(Icon);
          return (
            <button key={label} onClick={() => go(to, status)}>
              <span>
                {symbol}
                {label}
                <ArrowUpRight />
              </span>
              <strong>{value}</strong>
            </button>
          );
        })}
      </section>
      {loadError && (
        <div role="alert">
          Refresh failed. Showing previously loaded records.
        </div>
      )}
      <div className="admin-layout">
        <div
          className="admin-menu bill-card"
          role="group"
          aria-label="Admin sections"
        >
          {sections.map(([name, Icon]) => {
            const icon = createElement(Icon);
            const count =
              name === "Review"
                ? queue
                : name === "Support"
                  ? unresolved
                  : null;
            return (
              <button
                key={name}
                aria-pressed={section === name}
                onClick={() => go(name)}
              >
                {icon}
                {name}
                {count !== null && <span>{count}</span>}
              </button>
            );
          })}
        </div>
        <section className="admin-content" aria-busy={busy}>
          {!dialog && mutation.error && (
            <div role="alert">{mutation.error.message}</div>
          )}
          {!dialog && mutation.isSuccess && (
            <div role="status">Changes saved.</div>
          )}
          {section === "Finance" ? (
            <Invoices items={invoices} />
          ) : (
            <div className="bill-card admin-panel">
              <div className="row">
                <h2>
                  {section === "Review"
                    ? "Review queue"
                    : section === "Support"
                      ? "Support requests"
                      : section === "Audit"
                        ? "Audit log"
                        : section}
                </h2>
                {section === "Categories" && (
                  <button
                    className="primary"
                    onClick={() =>
                      open({ category: true, title: "Add category" })
                    }
                  >
                    <Plus />
                    Add category
                  </button>
                )}
              </div>
              {section === "Review" && (
                <div className="admin-queue">
                  <button
                    aria-pressed={filter === "Shops"}
                    onClick={() =>
                      go("Review", filter === "Shops" ? "" : "Shops")
                    }
                  >
                    <Store />
                    {waiting.length} {waiting.length === 1 ? "shop" : "shops"}
                  </button>
                  <button
                    aria-pressed={filter === "Listings"}
                    onClick={() =>
                      go("Review", filter === "Listings" ? "" : "Listings")
                    }
                  >
                    <FileText />
                    {flagged.length}{" "}
                    {flagged.length === 1 ? "listing" : "listings"}
                  </button>
                </div>
              )}
              {section === "Plans" && (catalog.isPending || catalog.error) ? (
                catalog.error ? (
                  <div role="alert">
                    Unable to load plans.{" "}
                    <button onClick={() => catalog.refetch()}>Retry</button>
                  </div>
                ) : (
                  <div role="status">Loading plans…</div>
                )
              ) : (
                <>
                  {(rows.length > 0 || query || filter) && (
                    <div className="admin-filters">
                      <label className="invoice-search">
                        <Search />
                        <input
                          type="search"
                          placeholder={
                            section === "Review"
                              ? "Search the queue"
                              : "Search " + section.toLowerCase()
                          }
                          aria-label={"Search " + section}
                          value={query}
                          onChange={(e) => {
                            search(e.target.value);
                            show(10);
                          }}
                        />
                      </label>
                      {section !== "Review" && (
                        <select
                          aria-label="Filter records"
                          value={filter}
                          onChange={(e) => {
                            select(e.target.value);
                            show(10);
                          }}
                        >
                          <option value="">
                            All{" "}
                            {section === "Plans"
                              ? "accounts"
                              : section === "Audit"
                                ? "actions"
                                : "statuses"}
                          </option>
                          {[
                            ...new Set([...filters, filter].filter(Boolean)),
                          ].map((value) => (
                            <option key={value} value={value}>
                              {value[0].toUpperCase() + value.slice(1)}
                            </option>
                          ))}
                        </select>
                      )}
                      <small>
                        {matches.length} of {rows.length}
                      </small>
                    </div>
                  )}
                  {matches.slice(0, limit).map((r) => (
                    <Record
                      key={r.type + r.item._id}
                      record={r}
                      open={open}
                      run={run}
                    />
                  ))}
                  {limit < matches.length && (
                    <button className="plain" onClick={() => show(limit + 10)}>
                      Show more
                    </button>
                  )}
                  {!matches.length && (
                    <div className="admin-empty">
                      {query || filter ? (
                        <>
                          <Search />
                          <h3>No matching records</h3>
                          <button className="plain" onClick={() => go(section)}>
                            Clear filters
                          </button>
                        </>
                      ) : section === "Review" ? (
                        <>
                          <CircleCheck />
                          <h3>All caught up</h3>
                          <p>No shops or listings need review.</p>
                          <button
                            className="plain"
                            onClick={() => go("Listings")}
                          >
                            View listings <ArrowUpRight />
                          </button>
                        </>
                      ) : (
                        <>
                          <FileText />
                          <h3>No records yet</h3>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </div>
      {dialog && (
        <AdminDialog
          dialog={dialog}
          close={() => {
            if (!busy) {
              mutation.reset();
              openDialog(null);
            }
          }}
          user={user}
          run={run}
          busy={busy}
          error={mutation.error}
        />
      )}
    </main>
  );
}
