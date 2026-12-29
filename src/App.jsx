import Brand from "./Brand";
import { lazy, Suspense, useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  ArrowLeft,
  Plus,
  LogOut,
  Search,
  MapPin,
  ArrowUpRight,
  Tag,
  House,
  CalendarDays,
  ShoppingBag,
  Wrench,
  BriefcaseBusiness,
  Car,
  Gift,
  Compass,
} from "lucide-react";
import { api, cache, dashboard, useData, locate } from "./api/client";
import { Footer, HomeSections, PublicPage } from "./pages/PublicPages";
import "./styles/public.css";
import Neighbourhood from "./pages/Neighbourhood";
import DealerPortal from "./pages/DealerPortal";
import Workspace from "./pages/Workspace";
import { Pricing } from "./pages/Billing";

const Explore = lazy(() => import("./pages/Explore"));
const categories = [
  ["Offers", Tag],
  ["Rentals", House],
  ["Events", CalendarDays],
  ["Buy & Sell", ShoppingBag],
  ["Services", Wrench],
  ["Jobs", BriefcaseBusiness],
  ["Vehicles", Car],
  ["Giveaways", Gift],
];
const auth = [
  "login",
  "signup",
  "verify-email",
  "forgot-password",
  "reset-password",
];
function Home({ user }) {
  const nav = useNavigate(),
    [error, setError] = useState("");
  return (
    <main className="wrap">
      <section className="hero panel">
        <div className="stack">
          <div className="eyebrow">
            <Compass /> YOUR LOCAL MARKETPLACE
          </div>
          <h1>
            Discover what’s happening
            <br />
            <em>around you.</em>
          </h1>
          <p>
            Find local offers, homes, events and everyday services. Explore your
            neighbourhood without signing in.
          </p>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              nav("/explore?q=" + encodeURIComponent(e.target.q.value));
            }}
          >
            <Search />
            <input
              name="q"
              placeholder="Search area, shop or listing"
              aria-label="Search listings"
            />
            <button className="primary">
              Explore <ArrowUpRight />
            </button>
          </form>
          <button
            className="plain"
            onClick={() =>
              locate((p) => nav("/explore?" + new URLSearchParams(p)), setError)
            }
          >
            <MapPin /> Use my current location
          </button>
          {error && <small>{error}</small>}
        </div>
        <Neighbourhood categories={categories} />
      </section>
      <div className="row">
        <h2>Explore categories</h2>
        <Link to="/explore">View all →</Link>
      </div>
      <div className="categories categoryCards">
        {categories.map((entry, i) => {
          const [name, Icon] = entry;
          return (
            <Link
              key={name}
              to={"/explore?category=" + encodeURIComponent(name)}
            >
              <Icon style={{ color: "var(--c" + i + ")" }} />
              <span>
                {name}
                <small>
                  {
                    [
                      "Local discounts",
                      "Homes and rooms",
                      "Things to do",
                      "Pre-owned goods",
                      "Local experts",
                      "Open positions",
                      "Cars and bikes",
                      "Free items",
                    ][i]
                  }
                </small>
              </span>
              <ArrowUpRight />
            </Link>
          );
        })}
      </div>
      <HomeSections user={user} />
    </main>
  );
}
export default function App() {
  const { pathname } = useLocation(),
    nav = useNavigate(),
    mode = pathname.slice(1),
    isAuth = auth.includes(mode);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "system"),
    [menu, setMenu] = useState(false);
  const { data, isPending, error } = useData("/auth/me", {
    refetchOnWindowFocus: "always",
  });
  const user = data?.user,
    Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      pathname === "/"
        ? "MyZoneDeals | Local offers, rentals and events"
        : pathname
            .split("/")
            .pop()
            .replace(/-/g, " ")
            .replace(/^./, (v) => v.toUpperCase()) + " | MyZoneDeals";
  }, [pathname]);
  const home = user ? dashboard(user) : "/login";
  async function logout() {
    try {
      await api("/auth/logout", {});
      cache.clear();
      cache.setQueryData(["/auth/me"], { user: null });
      nav("/");
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <Brand theme={theme} onClick={() => setMenu(false)} />
          {!isAuth && (
            <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
              <NavLink to="/explore">Explore</NavLink>
              <NavLink to="/blog">Blog</NavLink>
              <NavLink to="/pricing">Pricing</NavLink>
              {user && <NavLink to={home}>Dashboard</NavLink>}
              {user && user.role !== "superadmin" && (
                <NavLink to="/account/billing">Billing</NavLink>
              )}
              {user ? (
                <button className="plain" onClick={logout}>
                  <LogOut /> Sign out
                </button>
              ) : (
                <Link to="/login">Sign in</Link>
              )}
            </nav>
          )}
          <button
            className="plain theme"
            aria-label={"Theme: " + theme}
            title={"Theme: " + theme}
            onClick={() =>
              setTheme(
                theme === "system"
                  ? "dark"
                  : theme === "dark"
                    ? "light"
                    : "system",
              )
            }
          >
            <Icon />
          </button>
          {isAuth ? (
            <Link className="line" to="/">
              <ArrowLeft /> Home
            </Link>
          ) : (
            <>
              <Link className="btn primary" to={user ? home : "/signup"}>
                <Plus />
                Post
              </Link>
              <button
                className="plain burger"
                aria-label="Menu"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </>
          )}
        </div>
      </header>
      <Suspense fallback={<p className="wrap">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          {auth.map((m) => (
            <Route
              key={m}
              path={"/" + m}
              element={
                user ? (
                  <Navigate to={home} />
                ) : (
                  <DealerPortal key={m} mode={m} />
                )
              }
            />
          ))}
          <Route
            path="/shop-portal"
            element={<Navigate to="/login" replace />}
          />
          <Route
            path="/pricing"
            element={
              <main className="wrap section">
                <Pricing user={user} />
              </main>
            }
          />
          {["/explore", "/listing/:id", "/listings/:id"].map((p) => (
            <Route
              key={p}
              path={p}
              element={<Explore key={pathname} theme={theme} />}
            />
          ))}
          {[
            "/terms",
            "/terms-and-conditions",
            "/refund-policy",
            "/privacy",
            "/privacy-policy",
            "/about",
            "/contact",
            "/blog",
            "/blog/:slug",
          ].map((p) => (
            <Route key={p} path={p} element={<PublicPage key={pathname} />} />
          ))}
          <Route
            path="*"
            element={
              isPending ? (
                <p className="wrap">Loading account…</p>
              ) : error ? (
                <p role="alert">Unable to load account. Refresh to retry.</p>
              ) : !user ? (
                <Navigate to="/login" />
              ) : pathname === home ||
                (pathname === "/account/billing" &&
                  user.role !== "superadmin") ? (
                <Workspace
                  theme={theme}
                  key={pathname}
                  user={user}
                  billing={pathname === "/account/billing"}
                />
              ) : (
                <Navigate to={home} replace />
              )
            }
          />
        </Routes>
      </Suspense>
      {!pathname.startsWith("/explore") && !isAuth && <Footer theme={theme} />}
    </>
  );
}
