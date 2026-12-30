import Dashboard from "./Dashboard";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import Admin from "./Admin";
import { api, cache, useData } from "../api/client";
export default function Workspace({ user, theme }) {
  const admin = user.role === "superadmin",
    business = user.role === "shop_owner";
  const { data, error, refetch, isFetching } = useData(
    admin ? "/admin" : "/publisher/dashboard",
  );
  const [tab, set] = useState("Overview");
  const mutation = useMutation({
    mutationFn: ([path, body]) => api(path, body),
    onSuccess: async () => {
      await cache.invalidateQueries();
      set("Overview");
    },
  });
  function send(path, body = {}, onSuccess) {
    mutation.mutate([path, body], { onSuccess });
  }
  if (!data || (!admin && !data.access?.plan))
    return (
      <main className="wrap section stack">
        <h1>{user.name}</h1>
        {isFetching ? (
          <p role="status">Loading dashboard...</p>
        ) : (
          <section className="panel stack">
            <h2>
              {admin
                ? "Unable to load the admin panel"
                : "Unable to load posting activity"}
            </h2>
            <p role="alert">{error?.message || "Please try again shortly."}</p>
            <div className="line">
              <button onClick={() => refetch()}>Retry</button>
              <Link to="/contact">Contact support</Link>
            </div>
          </section>
        )}
      </main>
    );
  if (!admin)
    return (
      <Dashboard
        {...{ user, data, theme, send, mutation, business, tab, set }}
      />
    );
  return (
    <Admin
      user={user}
      data={data}
      send={send}
      mutation={mutation}
      refresh={refetch}
      refreshing={isFetching}
      loadError={error}
    />
  );
}
