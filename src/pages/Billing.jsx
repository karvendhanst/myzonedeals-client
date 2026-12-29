import icon from "../assets/myzonedeals-icon.svg";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CreditCard,
  Download,
  FileText,
  Images,
  Layers,
  LayoutDashboard,
  LogOut,
  Pencil,
  ReceiptText,
  Search,
  Store,
  X,
  Zap,
} from "lucide-react";
import {
  api,
  base,
  cache,
  dashboard,
  date,
  rupees,
  useData,
} from "../api/client";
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
        <input name="name" defaultValue={user.name} required maxLength="80" />
      </label>
      <label>
        Phone
        <input
          name="phone"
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
async function checkout(plan, user, notify) {
  const config = await api("/billing/checkout", {
    plan: plan._id,
    price: plan.price,
  });
  if (!window.Razorpay)
    await new Promise((ok, no) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = ok;
      script.onerror = () => no(Error("Checkout failed to load."));
      document.head.append(script);
    });
  return new Promise((resolve, reject) => {
    const payment = new window.Razorpay({
      modal: { ondismiss: () => resolve() },
      ...config,
      name: "MyZoneDeals",
      image: new URL(icon, location.href).href,
      description: plan.name + " monthly",
      prefill: { email: user.email, name: user.name },
      theme: { color: "#087f73" },
      handler: async (payload) => {
        try {
          const result = await api("/billing/confirm", payload);
          notify(
            result.paid
              ? "Payment received."
              : "Payment confirmation pending. Refresh Billing shortly.",
          );
          await cache.invalidateQueries();
          resolve();
        } catch (e) {
          reject(e);
        }
      },
    });
    payment.open();
  });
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
function Benefits({ plan }) {
  return (
    <ul className="plan-benefits">
      <li>
        <FileText />
        {plan.posts} posts per month
      </li>
      <li>
        <Images />
        {plan.images} images per post
      </li>
      {plan.shops > 0 && (
        <li>
          <Store />
          {plan.shops} shop {plan.shops === 1 ? "slot" : "slots"}
        </li>
      )}
    </ul>
  );
}
function Policies() {
  return (
    <small className="plan-policies">
      Subscriptions renew monthly until cancelled. Review the{" "}
      <Link to="/terms">terms and conditions</Link> and{" "}
      <Link to="/refund-policy">cancellation and refund policy</Link> before
      subscribing.
    </small>
  );
}
export function Pricing({ user, access }) {
  const { data, error, refetch, isPending } = useData("/marketplace/catalog");
  const [role, setRole] = useState(
    access ? user.role : roles[user?.role] ? user.role : "individual",
  );
  const [selected, choose] = useState(null);
  const [message, notify] = useState("");
  const pay = useMutation({
    mutationFn: (plan) => checkout(plan, user, notify),
  });
  const feedback = useRef(null);
  useEffect(() => {
    feedback.current?.scrollIntoView({ block: "nearest" });
  }, [message, pay.error]);
  const plans = data?.plans.filter((p) => p.role === role) || [];
  const trial = plans.find((p) => !p.price);
  const paid = plans.filter((p) => p.price);
  const locked = !!access?.subscription && !access.expired;
  const Heading = access ? "h2" : "h1";
  return (
    <section className="plan-picker">
      <div className="row">
        <Heading>Monthly plans</Heading>
        {!access && (
          <div className="plan-switch" role="group" aria-label="Account type">
            {Object.entries(roles).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={role === key}
                onClick={() => setRole(key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {!access && (
        <p>
          Browse for free.
          {trial && (
            <>
              {" "}
              Publish {trial.posts} posts free for {trial.days} days, starting
              with your first publication. No card required.
            </>
          )}
        </p>
      )}
      {locked && (
        <p>Other plans become available when your current subscription ends.</p>
      )}
      {isPending ? (
        <div role="status">Loading plans…</div>
      ) : error || !paid.length ? (
        <div role="alert">
          Plans are unavailable.{" "}
          <button onClick={() => refetch()}>Retry</button>
        </div>
      ) : (
        <div className="plan-grid">
          {paid.map((plan, index) => {
            const current =
              locked &&
              (access.plan._id
                ? access.plan._id === plan._id
                : access.plan.name === plan.name);
            const Icon = [Layers, Zap, Store][index] || Layers;
            return (
              <article
                className="bill-card plan-choice"
                key={plan._id}
                data-current={current}
              >
                <h3 className="line">
                  <span className="bill-icon">
                    <Icon />
                  </span>
                  {plan.name}
                  {current && <Check />}
                </h3>
                <div className="plan-rate">
                  <strong>{rupees(plan.price)}</strong> / month
                </div>
                <Benefits plan={plan} />
                {access ? (
                  <button
                    disabled={locked || pay.isPending}
                    onClick={() => {
                      notify("");
                      pay.reset();
                      choose(plan);
                    }}
                  >
                    {current
                      ? "Current plan"
                      : locked
                        ? "Unavailable"
                        : pay.isPending && pay.variables?._id === plan._id
                          ? "Checkout in progress"
                          : "Choose " + plan.name}
                    {!locked && !pay.isPending && <ArrowRight />}
                  </button>
                ) : (
                  <Link
                    className="btn"
                    to={
                      !user
                        ? "/signup"
                        : user.role === "superadmin"
                          ? "/admin"
                          : "/account/billing"
                    }
                  >
                    {user ? "Manage plans" : "Start free"}
                    <ArrowUpRight />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
      {pay.error && (
        <div ref={feedback} role="alert">
          {pay.error.message}{" "}
          <Link to="/contact?topic=billing">Billing support</Link>
        </div>
      )}
      {message && (
        <div ref={feedback} role="status">
          {message}
        </div>
      )}
      <Policies />
      {selected && (
        <Modal title="Review subscription" close={() => choose(null)}>
          <div className="row plan-review">
            <h3>{selected.name}</h3>
            <b>{rupees(selected.price)} / month</b>
          </div>
          <Benefits plan={selected} />
          <Policies />
          <button
            className="primary"
            disabled={locked || pay.isPending}
            onClick={() => {
              choose(null);
              pay.mutate(selected);
            }}
          >
            Continue to checkout <ArrowRight />
          </button>
        </Modal>
      )}
    </section>
  );
}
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
export function AccountOverview({
  access: a,
  user,
  send,
  mutation,
  billing = false,
}) {
  const [dialog, open] = useState(null);
  const [accountError, setError] = useState("");
  const remaining = Math.max(0, a.plan.posts - a.used);
  const status = a.expired
    ? "Expired"
    : a.cancelled
      ? "Renewal off"
      : a.end
        ? "Active"
        : "Not started";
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
          <div className="bill-plan">
            <div className="line">
              <CreditCard />
              {a.expired ? "Previous plan" : "Current plan"}
            </div>
            <h2>
              {a.plan.name} <span>{status}</span>
            </h2>
            <div className="line">
              <CalendarDays />
              {!a.end
                ? "Starts on first publication"
                : (a.expired
                    ? "Expired "
                    : a.cancelled
                      ? "Access until "
                      : "Period ends ") + date(a.end)}
            </div>
            {!billing && (
              <Link className="line manage-plan" to="/account/billing">
                Manage billing <ArrowUpRight />
              </Link>
            )}
            {billing && a.subscription && !a.cancelled && !a.expired && (
              <button
                className="plain"
                disabled={mutation.isPending}
                onClick={() => show("cancel")}
              >
                Cancel renewal
              </button>
            )}
          </div>
          <div className="bill-usage">
            <div className="row">
              <b>Posts used</b>
              <span>
                {a.used} / {a.plan.posts}
              </span>
            </div>
            <progress
              aria-label="Posts used"
              max={Math.max(1, a.plan.posts)}
              value={a.used}
            />
            <div>
              {a.expired
                ? "Period ended"
                : remaining +
                  " " +
                  (remaining === 1 ? "post" : "posts") +
                  " remaining"}
            </div>
          </div>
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
                Your {a.plan.name} plan will not renew. You can keep using it{" "}
                {a.end ? "until " + date(a.end) : "through the current period"}.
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

export default function Billing({ invoices, ...props }) {
  const { user, access: a } = props;
  return (
    <main className="wrap billing-page">
      <div className="row bill-heading">
        <h1>Billing & plans</h1>
        <Link className="line" to={dashboard(user)}>
          <LayoutDashboard />
          Dashboard
        </Link>
      </div>
      <AccountOverview {...props} billing /> <Pricing user={user} access={a} />
      <Invoices items={invoices} />
      <Link className="bill-help" to="/contact?topic=billing">
        Get billing support <ArrowUpRight />
      </Link>
    </main>
  );
}
