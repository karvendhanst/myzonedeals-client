import { categories, categoryColor } from "./categories";
import About from "./pages/About";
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
  Compass,
  Map as MapIcon,
  ArrowRight,
  LocateFixed,
} from "lucide-react";
import { api, cache, dashboard, useData, locate } from "./api/client";
import { Footer, HomeSections, PublicPage } from "./pages/PublicPages";
import "./styles/public.css";
import Neighbourhood from "./pages/Neighbourhood";
import DealerPortal from "./pages/DealerPortal";
import Workspace from "./pages/Workspace";

const Explore = lazy(() => import("./pages/Explore"));
const auth = [
  "login",
  "signup",
  "verify-email",
  "forgot-password",
  "reset-password",
];
function Home({ user }) {
  const nav = useNavigate(),
    [locating, setLocating] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="wrap landing">
      <section className="hero">
        <div className="stack">
          <div className="eyebrow">
            <Compass /> Local marketplace
          </div>
          <h1>
            Discover more
            <br />
            <em>right next door.</em>
          </h1>
          <p>
            Find local offers, homes, events and services on the map. No sign-in needed.
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to="/explore">
              <MapIcon aria-hidden="true" /> Explore map
              <ArrowRight aria-hidden="true" />
            </Link>
            <button
              className="plain"
              disabled={locating}
              onClick={() => {
                setError("");
                setLocating(true);
                locate(
                  (p) => nav("/explore?" + new URLSearchParams(p)),
                  (message) => {
                    setLocating(false);
                    setError(message);
                  },
                );
              }}
            >
              <LocateFixed />
              {locating ? "Locating…" : "Use my location"}
            </button>
          </div>
          {error && <small role="alert">{error}</small>}
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = e.currentTarget.elements.q.value.trim();
              nav(q ? "/explore?q=" + encodeURIComponent(q) : "/explore");
            }}
          >
            <Search />
            <input
              name="q"
              type="search"
              placeholder="Search an area, shop or listing"
              aria-label="Search listings"
            />
            <button type="submit">Search</button>
          </form>
        </div>
        <Neighbourhood />
      </section>
      <section className="browse">
        <div className="row">
          <h2>Browse by category</h2>
          <Link className="line" to="/explore">
            View all <ArrowRight />
          </Link>
        </div>
        <div className="categories categoryCards">
          {categories.map((entry) => {
            const [name, Icon] = entry;
            return (
              <Link
                key={name}
                to={"/explore?category=" + encodeURIComponent(name)}
                style={{ "--category": categoryColor(name) }}
              >
                <Icon />
                {name}
              </Link>
            );
          })}
        </div>
      </section>
      <HomeSections user={user} />
    </main>
  );
}
export default function App() {
  const { pathname, key } = useLocation(),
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
  }, [pathname, key]);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest("header"))
      )
        setMenu(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [menu]);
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
              <NavLink to="/explore">Explore map</NavLink>
              <NavLink to="/blog">Local guides</NavLink>
              <NavLink to="/about">About</NavLink>
              {user && <NavLink to={home}>Dashboard</NavLink>}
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
              <Link
                className="btn primary"
                onClick={() => setMenu(false)}
                to={user ? home : "/signup"}
                state={
                  user && user.role !== "superadmin" ? { compose: true } : null
                }
              >
                {user?.role === "superadmin" ? (
                  "Admin"
                ) : (
                  <>
                    <Plus />
                    <span>Post</span>
                  </>
                )}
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
          <Route path="/about" element={<About user={user} />} />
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
          <Route path="/pricing" element={<Navigate to="/" replace />} />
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
              ) : pathname === home ? (
                <Workspace theme={theme} key={pathname} user={user} />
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
