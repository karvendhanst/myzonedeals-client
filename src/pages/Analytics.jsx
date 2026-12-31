import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Dropdown from "../Dropdown";
import { rupees } from "../api/client";
import "../styles/analytics.css";

const count = (n) => n.toLocaleString("en-IN");
const rate = ({ views, contacts }) => (views ? (contacts * 100) / views : null);
const format = (n, metric) =>
  n == null
    ? "—"
    : metric === "rate"
      ? n.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + "%"
      : count(n);
const metrics = {
  views: "Views",
  contacts: "Contact clicks",
  rate: "Click rate",
  reports: "Reports",
  total: "Posts",
};
const primaryMetrics = ["views", "contacts", "rate"];
const colors = {
  live: "var(--accent)",
  draft: "#8090a5",
  scheduled: "#5584eb",
  expired: "#e5a03b",
  archived: "#a582cd",
  rejected: "#dc6169",
  pending: "#18a7b4",
};

function summarize(posts) {
  const total = {
    total: posts.length,
    views: 0,
    contacts: 0,
    reports: 0,
    tracked: 0,
  };
  for (const p of posts) {
    if (!p.shopId) {
      total.tracked++;
      total.views += p.views || 0;
      total.contacts += p.contacts || 0;
    }
    total.reports += p.reports || 0;
  }
  return {
    ...total,
    rate: rate(total),
    ...(!total.tracked && { views: null, contacts: null }),
  };
}

function StatusChart({ states }) {
  const total = states.reduce((sum, [, n]) => sum + n, 0);
  return (
    <article className="status-chart">
      <h3>Status breakdown</h3>
      <div className="status-body">
        <div className="status-track" aria-hidden="true">
          {states.map(([key, n]) => (
            <i
              key={key}
              style={{ flex: n, background: colors[key] || "#8999ac" }}
            />
          ))}
        </div>
        <ul>
          {states.map(([key, n]) => (
            <li key={key}>
              <i style={{ background: colors[key] || "#8999ac" }} />
              {key}
              <b>{count(n)}</b>
              <small>{Math.round((n * 100) / total)}%</small>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function CreationChart({ posts, now, noun }) {
  const monthKey = (d) => d.getUTCFullYear() * 12 + d.getUTCMonth();
  const ist = (ms) => new Date(ms + 330 * 60000);
  const today = ist(now);
  const current = monthKey(today);
  const months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + i, 1),
    );
    return {
      label: date.toLocaleDateString("en-IN", {
        month: "short",
        timeZone: "UTC",
      }),
      year: date.getUTCFullYear(),
      value: 0,
    };
  });
  for (const p of posts) {
    const index = monthKey(ist(Date.parse(p.createdAt))) - current + 5;
    if (months[index]) months[index].value++;
  }
  const peak = Math.max(1, ...months.map((m) => m.value));
  return (
    <article className="creation-chart">
      <h3>New {noun} by month</h3>
      <small>Last six months including this month · IST</small>
      <div className="monthly-bars">
        {months.map((m) => (
          <div key={m.label} title={m.label + " " + m.year}>
            <b>{count(m.value)}</b>
            <i style={{ height: (96 * m.value) / peak + "px" }} />
            <small>{m.label}</small>
          </div>
        ))}
      </div>
    </article>
  );
}

function ContactChart({ stats }) {
  const peak = Math.max(stats.views, stats.contacts, 1);
  return (
    <div className="contact-chart">
      <h4>Views to contact</h4>
      {["views", "contacts"].map((key) => (
        <div key={key}>
          <span>{metrics[key]}</span>
          <i
            aria-hidden="true"
            style={{ width: (100 * stats[key]) / peak + "%" }}
          />
          <span>{format(stats[key], key)}</span>
        </div>
      ))}
    </div>
  );
}

function Comparison({ posts, shops, business, stats }) {
  const [by, group] = useState("title");
  const [metric, select] = useState("views");
  const [sortKey, setSortKey] = useState(null);
  const tableMetric = sortKey ?? metric;
  const groups = {
    title: business ? "Offer" : "Listing",
    category: "Category",
    area: "Area",
    ...(business && { shop: "Shop", kind: "Offer type" }),
  };
  const shopMap = new Map(shops.map((s) => [s._id, s]));
  const buckets = new Map();
  for (const p of posts) {
    const shopId = p.shop || p.shopId;
    const shop = shopMap.get(shopId);
    const label =
      {
        title: p.title,
        category: p.category || "Offers",
        area: p.area || shop?.address?.city,
        shop: shop?.name,
        kind: p.kind || p.dealType,
      }[by] || "Unspecified";
    const key = by === "title" ? p._id : by === "shop" ? shopId : label;
    if (!buckets.has(key)) buckets.set(key, { key, label, items: [] });
    buckets.get(key).items.push(p);
  }
  const rows = Array.from(buckets.values(), ({ key, label, items }) => ({
    key,
    label,
    ...summarize(items),
  })).sort(
    (a, b) => (b[metric] ?? -1) - (a[metric] ?? -1) || b.views - a.views,
  );
  const top = rows.slice(0, 5);
  const peak = top[0]?.[metric] || 1;
  return (
    <article className="comparison">
      <div className="comparison-head">
        <div>
          <h3>Performance comparison</h3>
          <small>
            Top {top.length} by {metrics[metric].toLowerCase()} · Lifetime
          </small>
        </div>
        <div className="chart-controls">
          <Dropdown
            aria-label="Group performance by"
            value={by}
            onChange={(e) => group(e.target.value)}
          >
            {Object.entries(groups).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Dropdown>
          <div
            role="group"
            aria-label="Rank by metric"
            className="metric-switch"
          >
            {primaryMetrics.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={metric === key}
                onClick={() => {
                  select(key);
                  setSortKey(null);
                }}
              >
                {metrics[key]}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="performance-list">
        <table>
          <thead>
            <tr>
              <th>{groups[by]}</th>
              {primaryMetrics.map((key) => (
                <th
                  key={key}
                  aria-sort={key === metric ? "descending" : undefined}
                >
                  {metrics[key]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {top.map((row) => (
              <tr key={row.key}>
                <th scope="row">
                  {row.label}
                  <div className="rank-track">
                    <i style={{ width: (100 * row[metric]) / peak + "%" }} />
                  </div>
                </th>
                {primaryMetrics.map((key) => (
                  <td key={key} data-label={metrics[key]}>
                    {format(row[key], key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ContactChart stats={stats} />
      <details>
        <summary>
          Full breakdown ({rows.length}) <ChevronDown />
        </summary>
        <div
          className="analytics-scroll"
          tabIndex={0}
          role="region"
          aria-label="Performance data"
        >
          <table>
            <thead>
              <tr>
                <th>{groups[by]}</th>
                {Object.entries(metrics).map(([key, label]) => (
                  <th
                    key={key}
                    aria-sort={key === tableMetric ? "descending" : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => setSortKey(key)}
                      aria-label={"Sort by " + label}
                    >
                      {label} {key === tableMetric && <ChevronDown />}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...rows]
                .sort((a, b) => (b[tableMetric] ?? -1) - (a[tableMetric] ?? -1))
                .map((r) => (
                  <tr key={r.key}>
                    <th scope="row">{r.label}</th>
                    {Object.keys(metrics).map((key) => (
                      <td key={key}>{format(r[key], key)}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}

export default function Analytics({ data, business, postStatus }) {
  const posts = [...data.posts, ...data.legacy];
  const noun = business ? "offers" : "listings";
  const stats = summarize(posts);
  const now = new Date().getTime();
  const states = new Map();
  let ending = 0;
  for (const p of posts) {
    const status = postStatus(p);
    states.set(status, (states.get(status) || 0) + 1);
    if (
      status === "live" &&
      Date.parse(p.end || p.validTill) <= now + 7 * 86400000
    )
      ending++;
  }
  const invoices = data.invoices || [];
  const paid = invoices.reduce((n, i) => n + i.amount, 0);
  const refunds = invoices.reduce((n, i) => n + (i.refunded || 0), 0);
  return (
    <section className="analytics" aria-label="Dashboard analytics">
      <div className="analytics-summary">
        <div className="summary-values">
          {[
            ["Live " + noun, count(states.get("live") || 0)],
            ["Lifetime views", format(stats.views, "views")],
            ["Contact clicks", format(stats.contacts, "contacts")],
            ["Click rate", format(stats.rate, "rate")],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              {value === "—" ? (
                <span className="summary-empty" aria-label="Unavailable">
                  -
                </span>
              ) : (
                <strong>{value}</strong>
              )}
            </div>
          ))}
        </div>
        <small>
          Click rate = contact clicks ÷ views. Repeat clicks count. A dash means
          no tracking or no rate yet.
          {data.legacy.length > 0 &&
            " Older offers are excluded from views and clicks."}
        </small>
      </div>
      {posts.length > 0 ? (
        <>
          <div className="chart-grid">
            <Comparison
              posts={posts}
              shops={data.shops}
              business={business}
              stats={stats}
            />
            <StatusChart states={[...states].sort((a, b) => b[1] - a[1])} />
            <CreationChart posts={posts} now={now} noun={noun} />
          </div>
          <div className="analytics-facts">
            <span>
              Ends within 7 days <b>{count(ending)}</b>
            </span>
            <span>
              Reports <b>{count(stats.reports)}</b>
            </span>
            {business && (
              <span>
                Verified shops{" "}
                <b>
                  {data.shops.filter((s) => s.isVerified).length} /{" "}
                  {data.shops.length}
                </b>
              </span>
            )}
          </div>
        </>
      ) : (
        <p>
          Create your first {business ? "offer" : "listing"} to see performance
          charts here.
        </p>
      )}
      {invoices.length > 0 && (
        <div className="analytics-facts">
          <span>
            Plan payments <b>{rupees(paid / 100)}</b>
          </span>
          <span>
            Refunds <b>{rupees(refunds / 100)}</b>
          </span>
          <span>
            Net plan spend <b>{rupees((paid - refunds) / 100)}</b>
          </span>
        </div>
      )}
    </section>
  );
}
