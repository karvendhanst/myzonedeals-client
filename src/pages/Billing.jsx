import LimitedField from "../LimitedField";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Download,
  FileText,
  LogOut,
  Pencil,
  ReceiptText,
  Search,
  X,
} from "lucide-react";
import { api, base, date, rupees } from "../api/client";
import "../styles/billing.css";

export function ProfileForm({ user, send, busy }) {
  return (
    <form
      className="stack compact"
      onSubmit={(e) => {
        e.preventDefault();
        send(
          "/account/profile",
          Object.fromEntries(new FormData(e.currentTarget)),
        );
      }}
    >
      <p>{user.email}</p>
      <label>
        Full name
        <LimitedField
          name="name"
          defaultValue={user.name}
          required
          maxLength="80"
        />
      </label>
      <label>
        Phone
        <LimitedField
          name="phone"
          maxLength={10}
          defaultValue={user.phone}
          inputMode="numeric"
          pattern="[0-9]{10}"
        />
      </label>
      <button className="primary" disabled={busy}>
        {busy ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="bill-modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="row">
        <h2>{title}</h2>
        <button className="plain" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
const roles = { individual: "Individual", shop_owner: "Business owner" };
export function Invoices({ items = [] }) {
  const [query, filter] = useState("");
  const [limit, setLimit] = useState(5);
  const matches = items.filter((i) =>
    [i.plan, i.email, i._id, date(i.issued)]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="bill-card bill-invoices">
      <div className="row">
        <h2 className="line">
          <ReceiptText /> Invoices
        </h2>
        {items.length > 0 && (
          <label className="invoice-search">
            <Search />
            <input
              type="search"
              aria-label="Search invoices"
              placeholder="Search invoices"
              value={query}
              onChange={(e) => {
                filter(e.target.value);
                setLimit(5);
              }}
            />
          </label>
        )}
      </div>
      {!items.length ? (
        <div className="bill-empty">
          <FileText />
          Your PDF invoices will appear here after your first payment.
        </div>
      ) : !matches.length ? (
        <p>
          No matching invoices.{" "}
          <button onClick={() => filter("")}>Clear search</button>
        </p>
      ) : (
        <>
          {matches.slice(0, limit).map((i) => (
            <div key={i._id} className="invoice-entry">
              <div>
                <b>{i.plan}</b>
                <small>
                  {date(i.issued)} · {i.email}
                </small>
              </div>
              <div>
                {rupees(i.amount / 100)}
                <small>
                  {i.refunded ? "Refunded " + rupees(i.refunded / 100) : "Paid"}
                </small>
              </div>
              <a
                className="btn"
                href={base + "/billing/invoice/" + i._id}
                aria-label={
                  "Download " + i.plan + " invoice for " + date(i.issued)
                }
              >
                <Download /> PDF
              </a>
            </div>
          ))}
          {matches.length > limit && (
            <button className="plain" onClick={() => setLimit(limit + 5)}>
              Show more invoices
            </button>
          )}
        </>
      )}
    </section>
  );
}
function PostingMeter({ value, limit, label, children }) {
  const progress = Math.min(1, value / Math.max(1, limit));
  return (
    <div className="posting-meter">
      <div className="usage-ring">
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="34" />
          <circle
            cx="40"
            cy="40"
            r="34"
            pathLength="100"
            strokeDasharray={progress * 100 + " 100"}
          />
        </svg>
        <strong>
          {value}
          <span> / {limit}</span>
        </strong>
      </div>
      <div>
        <h3>{label}</h3>
        <small>{children}</small>
      </div>
    </div>
  );
}
export function AccountOverview({ access: a, user, send, mutation, active }) {
  const [dialog, open] = useState(null);
  const [accountError, setError] = useState("");
  const openSlots = Math.max(0, a.plan.posts - active);
  const monthlyRemaining = Math.max(0, a.plan.posts - a.used);
  function show(name) {
    mutation.reset();
    setError("");
    open(name);
  }
  function save(path, body) {
    send(path, body, () => open(null));
  }
  const profile = dialog === "profile";
  return (
    <>
      <div className="bill-overview">
        <section className="bill-summary">
          <div className="row posting-title">
            <h2 className="line">
              <FileText /> Posting activity
            </h2>
            <span className="line">
              <CalendarDays /> Monthly reset {date(a.reset)} (IST)
            </span>
          </div>
          <PostingMeter
            label="Active posts"
            value={active}
            limit={a.plan.posts}
          >
            {openSlots
              ? openSlots +
                (openSlots === 1
                  ? " slot available now"
                  : " slots available now")
              : "Archive a post or schedule after one ends."}
          </PostingMeter>
          <PostingMeter
            label="Monthly publications"
            value={a.used}
            limit={a.plan.posts}
          >
            {monthlyRemaining}{" "}
            {monthlyRemaining === 1 ? "publication" : "publications"} remaining
          </PostingMeter>
          {a.subscription && !a.cancelled && (
            <button
              className="plain"
              disabled={mutation.isPending}
              onClick={() => show("cancel")}
            >
              Cancel renewal
            </button>
          )}
        </section>
        <section className="bill-card bill-account">
          <div className="line">
            <span className="bill-avatar">
              {user.name
                ?.trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
            <div>
              <h2>{user.name}</h2>
              <small>{roles[user.role]}</small>
            </div>
          </div>
          <p>{user.email}</p>
          <div className="row">
            <button className="plain" onClick={() => show("profile")}>
              <Pencil />
              Edit profile
            </button>
            <button className="plain" onClick={() => show("logout")}>
              <LogOut />
              Sign out everywhere
            </button>
          </div>
        </section>
      </div>
      {!dialog && mutation.error && (
        <div role="alert">{mutation.error.message}</div>
      )}
      {!dialog && mutation.isSuccess && <div role="status">Changes saved.</div>}
      {dialog && (
        <Modal
          title={
            profile
              ? "Account profile"
              : dialog === "cancel"
                ? "Cancel renewal?"
                : "Sign out everywhere?"
          }
          close={() => open(null)}
        >
          {profile ? (
            <ProfileForm user={user} busy={mutation.isPending} send={save} />
          ) : dialog === "cancel" ? (
            <>
              <p>
                Stop automatic renewal of your previous subscription? Free
                posting will remain available.
              </p>
              <button
                className="primary"
                disabled={mutation.isPending}
                onClick={() => save("/billing/cancel")}
              >
                Confirm cancellation
              </button>
            </>
          ) : (
            <>
              <p>This signs you out on all devices, including this one.</p>
              <button
                className="primary"
                onClick={() =>
                  api("/auth/logout-all", {})
                    .then(() => location.assign("/login"))
                    .catch((e) => setError(e.message))
                }
              >
                Sign out everywhere
              </button>
            </>
          )}
          {(accountError || mutation.error) && (
            <div role="alert">{accountError || mutation.error.message}</div>
          )}
        </Modal>
      )}
    </>
  );
}
