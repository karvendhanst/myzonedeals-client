import LimitedField from "../LimitedField";
import icon from "../assets/myzonedeals-icon.svg";
import { Street } from "./Neighbourhood";
import CodeFields from "./CodeFields";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin, useGoogleOAuth } from "@react-oauth/google";
import { Eye, EyeOff, Store, UserRound, ArrowRight } from "lucide-react";
import { api, cache, dashboard } from "../api/client";
const modes = {
  login: ["Welcome back", "Sign in to manage your listings.", "Sign in"],
  signup: [
    "Create your account",
    "Choose how you want to publish.",
    "Create account",
  ],
  "verify-email": [
    "Verify your email",
    "Enter the six-digit code sent to ",
    "Verify and continue",
  ],
  "forgot-password": [
    "Forgot password?",
    "We’ll email you a temporary reset code.",
    "Send reset code",
  ],
  "reset-password": [
    "Choose a new password",
    "Enter the reset code sent to ",
    "Reset password",
  ],
};
export default function DealerPortal({ mode }) {
  const nav = useNavigate();
  const recentCode = useLocation().state?.recentCode;
  const { scriptLoadedSuccessfully } = useGoogleOAuth();
  const [role, setRole] = useState(
      new URLSearchParams(location.search).get("role") === "shop_owner"
        ? "shop_owner"
        : "individual",
    ),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false),
    [pass, setPass] = useState(""),
    [two, setTwo] = useState(false);
  const saved = sessionStorage.getItem("verification-email") || "";
  const signup = mode === "signup",
    login = mode === "login",
    verify = mode === "verify-email",
    reset = mode === "reset-password",
    forgot = mode === "forgot-password";
  const [codeVersion, resetFields] = useState(0);
  const [wait, setWait] = useState(verify || reset ? 45 : 0);
  useEffect(() => {
    if (wait) {
      const t = setTimeout(() => setWait(wait - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [wait]);
  const [heading, sub, action] = modes[mode];
  const passwordError =
    !login && new TextEncoder().encode(pass).length > 72
      ? "Password exceeds 72 bytes. Shorten it to continue."
      : "";
  async function request(route, data) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api("/auth/" + route, data);
      if (result.user) {
        cache.clear();
        cache.setQueryData(["/auth/me"], result);
        sessionStorage.removeItem("verification-email");
        nav(dashboard(result.user), { replace: true });
        return;
      }
      if (route === "reset-password") {
        nav("/login?reset=1");
        return;
      }
      if (route === "resend-otp" || reset) {
        resetFields((n) => n + 1);
        setWait(45);
        return;
      }
      if (!result.verify && !(result.email && (signup || forgot)))
        throw new Error("Unable to confirm sign-in. Please try again.");
      sessionStorage.setItem(
        "verification-email",
        result.verify || result.email,
      );
      nav(forgot ? "/reset-password" : "/verify-email", {
        state: { recentCode: result.recentCode },
      });
    } catch (e) {
      setError(e.message);
      if (e.message.includes("authenticator")) setTwo(true);
    } finally {
      setBusy(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget));
    request(signup ? "register" : verify ? "verify-otp" : mode, {
      ...b,
      remember: !!b.remember,
      role,
    });
  }
  return (
    <main className="auth">
      <div className="auth-layout">
        <div className="auth-scene" aria-hidden="true">
          <h2>
            Your neighbourhood,
            <br />
            in one place.
          </h2>
          <Street />
        </div>
        <form
          className={
            "panel stack accountCard " +
            (login || signup ? "wideCard " : "") +
            mode
          }
          onSubmit={submit}
        >
          <div className="authHeading">
            <img src={icon} width="36" height="36" alt="" />
            <div>
              <h1>{heading}</h1>
              <p>
                {verify || reset
                  ? saved
                    ? sub + saved
                    : "Enter your email and the code we sent you."
                  : sub}
              </p>
            </div>
          </div>
          {verify && recentCode && !codeVersion && (
            <small role="status">
              A code was requested recently. Use the most recent email or
              request another code when the timer ends.
            </small>
          )}
          {login && location.search.includes("reset=1") && (
            <small>Password updated. Sign in to continue.</small>
          )}
          {signup && (
            <div className="split">
              {[
                ["individual", "Individual", UserRound],
                ["shop_owner", "Business owner", Store],
              ].map((entry) => {
                const [key, label, Icon] = entry;
                return (
                  <button
                    type="button"
                    key={key}
                    aria-label={label}
                    aria-pressed={role === key}
                    onClick={() => setRole(key)}
                  >
                    <Icon />
                    <span>
                      {label}
                      <small>
                        {key === "individual"
                          ? "Rent, sell or host an event"
                          : "Register a shop and post offers"}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {(signup || login) &&
            scriptLoadedSuccessfully &&
            import.meta.env.VITE_GOOGLE_CLIENT_ID && (
              <>
                <div className="google">
                  <GoogleLogin
                    onSuccess={({ credential }) =>
                      request("google", {
                        credential,
                        role: signup ? role : undefined,
                      })
                    }
                    onError={() => setError("Google sign-in failed.")}
                    shape="rectangular"
                  />
                </div>
                <div className="divider">or continue with email</div>
              </>
            )}
          <div className="formFields">
            {signup && (
              <label>
                Full name
                <LimitedField
                  name="name"
                  required
                  maxLength="80"
                  autoComplete="name"
                />
              </label>
            )}
            {!(reset || verify) || !saved ? (
              <label>
                Email address
                <LimitedField
                  name="email"
                  type="email"
                  maxLength={254}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>
            ) : (
              <input type="hidden" name="email" value={saved} />
            )}
            {(verify || reset || two) && (
              <CodeFields key={codeVersion} authenticator={two} />
            )}
            {!forgot && !verify && (
              <label>
                {reset ? "New password" : "Password"}
                <span className="password">
                  <input
                    name="password"
                    minLength={login ? 1 : 10}
                    type={show ? "text" : "password"}
                    autoComplete={login ? "current-password" : "new-password"}
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="plain"
                    aria-label={show ? "Hide password" : "Show password"}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </button>
                </span>
                {passwordError && <small role="alert">{passwordError}</small>}
                {!login && !passwordError && (
                  <small>
                    {pass.length < 10
                      ? "Use at least 10 characters"
                      : pass.length >= 14
                        ? "Long password"
                        : "Minimum length met"}
                  </small>
                )}
              </label>
            )}
          </div>
          {login && (
            <div className="row">
              <label className="line">
                <input name="remember" type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          )}
          {signup && (
            <small>
              Publishing is free. Your posting allowance resets every month.
            </small>
          )}
          {error && (
            <div role="alert">
              {error}{" "}
              {error.includes("already exists") && (
                <Link to="/login">Sign in</Link>
              )}
            </div>
          )}
          <button className="primary" disabled={busy || !!passwordError}>
            {busy ? "Please wait…" : action}
            <ArrowRight />
          </button>
          {(verify || reset) && saved && (
            <button
              type="button"
              disabled={busy || !!wait}
              onClick={() =>
                request(reset ? "forgot-password" : "resend-otp", {
                  email: saved,
                })
              }
            >
              Resend code {wait ? "in " + wait + "s" : ""}
            </button>
          )}
          <div className="center">
            {login
              ? "New to MyZoneDeals? "
              : signup
                ? "Already registered? "
                : ""}
            <Link to={login ? "/signup" : "/login"}>
              {login
                ? "Create account"
                : signup
                  ? "Sign in"
                  : "Back to sign in"}
            </Link>
          </div>
          <small className="authPolicies">
            {signup ? "By creating an account you agree to the " : ""}
            <Link to="/terms">
              {signup ? "terms and conditions" : "Terms and conditions"}
            </Link>{" "}
            &middot; <Link to="/privacy">Privacy policy</Link> &middot;{" "}
            <Link to="/contact">Help</Link>
          </small>
        </form>
      </div>
    </main>
  );
}
