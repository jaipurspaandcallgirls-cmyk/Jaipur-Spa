import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "";

interface DashboardData {
  published_profiles: number;
  draft_profiles: number;
  archived_profiles: number;
  totalImages: number;
  recent: Array<{ id: string; action: string; entity_type: string; created_at: string }>;
}

function App() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiUrl}/v1/admin/dashboard`, { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 401 ? "Cloudflare Access login required" : "Unable to load dashboard");
        return response.json() as Promise<{ data: DashboardData }>;
      })
      .then((body) => setDashboard(body.data))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load dashboard"));
  }, []);

  return (
    <main className="admin-shell">
      <aside>
        <div className="admin-brand">
          <span>J</span>
          <strong>Jaipur Spa</strong>
        </div>
        <nav aria-label="Admin navigation">
          <a className="active" href="/">Dashboard</a>
          <a href="/profiles">Profiles</a>
          <a href="/images">Images</a>
          <a href="/administrators">Administrators</a>
        </nav>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <p>Administration</p>
            <h1>Dashboard</h1>
          </div>
          <a href="/logout" className="outline-button">Sign out</a>
        </header>

        {error && <div className="notice">{error}</div>}

        <div className="metrics">
          <article><span>Published profiles</span><strong>{dashboard?.published_profiles ?? "—"}</strong></article>
          <article><span>Draft profiles</span><strong>{dashboard?.draft_profiles ?? "—"}</strong></article>
          <article><span>Archived profiles</span><strong>{dashboard?.archived_profiles ?? "—"}</strong></article>
          <article><span>Images</span><strong>{dashboard?.totalImages ?? "—"}</strong></article>
        </div>

        <div className="panels">
          <section>
            <h2>Quick actions</h2>
            <div className="actions">
              <a href="/profiles/new">Create profile</a>
              <a href="/profiles">Manage profiles</a>
              <a href="/administrators">Manage administrators</a>
            </div>
          </section>
          <section>
            <h2>Recent updates</h2>
            {dashboard?.recent.length ? (
              <ul className="activity">
                {dashboard.recent.map((item) => (
                  <li key={item.id}>
                    <span>{item.action.replaceAll("_", " ")}</span>
                    <time>{new Date(item.created_at).toLocaleString()}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No recent updates.</p>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
