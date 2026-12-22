import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  adminApi,
  type DashboardData,
  type ProfileImage,
  type Profile,
  type ProfileInput,
  type ProfileStatus,
} from "./api";
import "./styles.css";

type Screen = "dashboard" | "profiles" | "new-profile" | "edit-profile";

function getScreen(path: string): { screen: Screen; profileId?: string } {
  if (path === "/profiles/new") return { screen: "new-profile" };
  const editMatch = path.match(/^\/profiles\/([^/]+)\/?$/);
  if (editMatch && editMatch[1] !== "new") return { screen: "edit-profile", profileId: editMatch[1] };
  if (path.startsWith("/profiles")) return { screen: "profiles" };
  return { screen: "dashboard" };
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const route = getScreen(path);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    setError("");
    setNotice("");
  };

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname);
      setError("");
      setNotice("");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        if (route.screen === "dashboard") {
          const result = await adminApi.getDashboard();
          if (active) setDashboard(result);
        } else if (route.screen === "profiles" || route.screen === "edit-profile") {
          const result = await adminApi.getProfiles();
          if (active) setProfiles(result);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load admin data.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [route.screen, refreshKey]);

  const runProfileAction = async (
    profile: Profile,
    action: "publish" | "unpublish" | "archive" | "restore",
  ) => {
    if (action === "archive" && !window.confirm(`Archive “${profile.title}”? It will no longer be publicly listed.`)) {
      return;
    }

    setError("");
    setNotice("");
    try {
      if (action === "publish") await adminApi.publishProfile(profile.id);
      if (action === "unpublish") await adminApi.unpublishProfile(profile.id);
      if (action === "archive") await adminApi.archiveProfile(profile.id);
      if (action === "restore") await adminApi.restoreProfile(profile.id);
      setNotice(`Profile ${action === "restore" ? "restored to drafts" : `${action}ed`}.`);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The profile action failed.");
    }
  };

  const saveProfile = async (profileId: string | undefined, values: ProfileInput) => {
    if (profileId) await adminApi.updateProfile(profileId, values);
    else await adminApi.createProfile(values);
    setRefreshKey((key) => key + 1);
    navigate("/profiles");
    setNotice(profileId ? "Profile changes saved." : "Draft profile created.");
  };

  const selectedProfile = route.profileId
    ? profiles.find((profile) => profile.id === route.profileId)
    : undefined;
  const heading = route.screen === "dashboard"
    ? "Dashboard"
    : route.screen === "profiles"
      ? "Profiles"
      : route.screen === "new-profile"
        ? "New profile"
        : "Edit profile";

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
          <span className="brand-mark">J</span>
          <span><strong>Jaipur Spa</strong><small>ADMINISTRATION</small></span>
        </a>
        <nav aria-label="Admin navigation">
          <a className={route.screen === "dashboard" ? "active" : ""} href="/" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
            <span aria-hidden="true">⌂</span> Dashboard
          </a>
          <a className={route.screen.includes("profile") ? "active" : ""} href="/profiles" onClick={(event) => { event.preventDefault(); navigate("/profiles"); }}>
            <span aria-hidden="true">◈</span> Profiles
          </a>
        </nav>
        <div className="sidebar-note">Only publish listings after adult status, consent, and lawful service checks are documented.</div>
      </aside>

      <section className="admin-content">
        <header className="page-header">
          <div>
            <p className="eyebrow">Jaipur Spa · Admin</p>
            <h1>{heading}</h1>
          </div>
          <a href="/cdn-cgi/access/logout" className="outline-button">Sign out</a>
        </header>

        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {notice && <div className="notice notice-success" role="status">{notice}</div>}
        {loading && <p className="loading-message">Loading…</p>}

        {!loading && route.screen === "dashboard" && (
          <Dashboard
            data={dashboard}
            onNavigate={navigate}
            onRefresh={() => setRefreshKey((key) => key + 1)}
          />
        )}

        {!loading && route.screen === "profiles" && (
          <ProfileList
            profiles={profiles}
            onCreate={() => navigate("/profiles/new")}
            onEdit={(id) => navigate(`/profiles/${encodeURIComponent(id)}`)}
            onAction={runProfileAction}
          />
        )}

        {!loading && route.screen === "new-profile" && (
          <ProfileEditor onCancel={() => navigate("/profiles")} onSave={(values) => saveProfile(undefined, values)} />
        )}

        {!loading && route.screen === "edit-profile" && selectedProfile && (
          <ProfileEditor
            key={selectedProfile.id}
            profile={selectedProfile}
            onCancel={() => navigate("/profiles")}
            onSave={(values) => saveProfile(selectedProfile.id, values)}
          />
        )}

        {!loading && route.screen === "edit-profile" && !selectedProfile && !error && (
          <div className="empty-state">
            <h2>Profile not found</h2>
            <p>It may have been removed or you may not have permission to access it.</p>
            <button className="button button-dark" onClick={() => navigate("/profiles")}>Back to profiles</button>
          </div>
        )}
      </section>
    </main>
  );
}

function Dashboard({
  data,
  onNavigate,
  onRefresh,
}: {
  data: DashboardData | null;
  onNavigate: (path: string) => void;
  onRefresh: () => void;
}) {
  return (
    <>
      <div className="metrics">
        <Metric label="Published profiles" value={data?.published_profiles} />
        <Metric label="Draft profiles" value={data?.draft_profiles} />
        <Metric label="Archived profiles" value={data?.archived_profiles} />
        <Metric label="Images" value={data?.totalImages} />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading"><h2>Profile management</h2></div>
          <p className="muted">Create, review, and manage the public profile listings.</p>
          <div className="button-row">
            <button className="button button-gold" onClick={() => onNavigate("/profiles/new")}>Create profile</button>
            <button className="button button-outline" onClick={() => onNavigate("/profiles")}>View profiles</button>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Recent activity</h2>
            <button className="text-button" onClick={onRefresh}>Refresh</button>
          </div>
          {data?.recent.length ? (
            <ul className="activity-list">
              {data.recent.map((item) => (
                <li key={item.id}>
                  <span>{item.action.replaceAll("_", " ")}</span>
                  <time>{new Date(item.created_at).toLocaleString()}</time>
                </li>
              ))}
            </ul>
          ) : <p className="muted">No recent updates.</p>}
        </section>
      </div>
    </>
  );
}

function Metric({ label, value }: { label: string; value?: number }) {
  return <article className="metric-card"><span>{label}</span><strong>{value ?? "—"}</strong></article>;
}

function ProfileList({
  profiles,
  onCreate,
  onEdit,
  onAction,
}: {
  profiles: Profile[];
  onCreate: () => void;
  onEdit: (id: string) => void;
  onAction: (profile: Profile, action: "publish" | "unpublish" | "archive" | "restore") => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ProfileStatus | "ALL">("ALL");
  const [workingId, setWorkingId] = useState("");
  const [actionError, setActionError] = useState("");
  const filteredProfiles = useMemo(() => profiles.filter((profile) => {
    const matchesText = `${profile.title} ${profile.slug}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (status === "ALL" || profile.status === status);
  }), [profiles, query, status]);

  const runAction = async (profile: Profile, action: "publish" | "unpublish" | "archive" | "restore") => {
    setWorkingId(profile.id);
    setActionError("");
    try {
      await onAction(profile, action);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Profile action failed.");
    } finally {
      setWorkingId("");
    }
  };

  return (
    <section className="panel profile-panel">
      <div className="panel-heading profile-heading">
        <div>
          <h2>Profile listings</h2>
          <p className="muted">{profiles.length} {profiles.length === 1 ? "profile" : "profiles"} total</p>
        </div>
        <button className="button button-dark" onClick={onCreate}>Add profile</button>
      </div>
      {actionError && <div className="notice notice-error" role="alert">{actionError}</div>}
      <div className="filters">
        <label className="search-field">
          <span className="sr-only">Search profiles</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or slug" />
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value as ProfileStatus | "ALL")}>
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
      </div>
      {filteredProfiles.length ? (
        <div className="profile-list">
          {filteredProfiles.map((profile) => {
            const canPublish = profile.adult_verified && profile.consent_documented;
            return (
              <article className="profile-row" key={profile.id}>
                <div className="profile-info">
                  <div className="profile-title-line">
                    <h3>{profile.title}</h3>
                    <StatusBadge status={profile.status} />
                  </div>
                  <p className="slug">/{profile.slug}</p>
                  <p className="muted">{profile.description || "No description yet."}</p>
                  <div className="verification">
                    <span className={profile.adult_verified ? "verified" : ""}>{profile.adult_verified ? "✓" : "○"} Adult verified</span>
                    <span className={profile.consent_documented ? "verified" : ""}>{profile.consent_documented ? "✓" : "○"} Consent documented</span>
                  </div>
                </div>
                <div className="profile-actions">
                  <button className="button button-small button-outline" onClick={() => onEdit(profile.id)}>Edit</button>
                  {profile.status === "DRAFT" && (
                    <button
                      className="button button-small button-gold"
                      disabled={!canPublish || workingId === profile.id}
                      title={!canPublish ? "Complete adult and consent verification before publishing." : undefined}
                      onClick={() => void runAction(profile, "publish")}
                    >
                      Publish
                    </button>
                  )}
                  {profile.status === "PUBLISHED" && (
                    <button className="button button-small button-outline" disabled={workingId === profile.id} onClick={() => void runAction(profile, "unpublish")}>
                      Unpublish
                    </button>
                  )}
                  {profile.status === "ARCHIVED" ? (
                    <button className="button button-small button-outline" disabled={workingId === profile.id} onClick={() => void runAction(profile, "restore")}>
                      Restore draft
                    </button>
                  ) : (
                    <button className="button button-small button-danger" disabled={workingId === profile.id} onClick={() => void runAction(profile, "archive")}>
                      Archive
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h2>{profiles.length ? "No matching profiles" : "No profiles yet"}</h2>
          <p>{profiles.length ? "Try changing the search or status filter." : "Create a draft profile to begin. It will remain private until published."}</p>
          {!profiles.length && <button className="button button-dark" onClick={onCreate}>Create first profile</button>}
        </div>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: ProfileStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status.toLowerCase()}</span>;
}

function ProfileEditor({
  profile,
  onCancel,
  onSave,
}: {
  profile?: Profile;
  onCancel: () => void;
  onSave: (values: ProfileInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(profile?.title ?? "");
  const [slug, setSlug] = useState(profile?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(profile));
  const [description, setDescription] = useState(profile?.description ?? "");
  const [seoTitle, setSeoTitle] = useState(profile?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(profile?.seo_description ?? "");
  const [adultVerified, setAdultVerified] = useState(profile?.adult_verified ?? false);
  const [consentDocumented, setConsentDocumented] = useState(profile?.consent_documented ?? false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const updateTitle = (value: string) => {
    setTitle(value);
    if (!slugEdited) {
      setSlug(value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const values: ProfileInput = {
      title: title.trim(),
      slug: slug.trim(),
      description: description.trim(),
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      adultVerified,
      consentDocumented,
    };
    if (values.title.length < 3) {
      setFormError("Title must be at least 3 characters.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug)) {
      setFormError("Slug must use lowercase letters, numbers, and single hyphens.");
      return;
    }

    setSaving(true);
    try {
      await onSave(values);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not save this profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel profile-form" onSubmit={(event) => void submit(event)}>
      <div className="form-intro">
        <p className="muted">{profile ? `Editing /${profile.slug}` : "New profiles are saved as drafts and are not public until published."}</p>
      </div>
      {formError && <div className="notice notice-error" role="alert">{formError}</div>}
      <div className="form-grid">
        <label className="field field-wide">
          <span>Profile title <b aria-hidden="true">*</b></span>
          <input required minLength={3} maxLength={160} value={title} onChange={(event) => updateTitle(event.target.value)} />
        </label>
        <label className="field field-wide">
          <span>Page slug <b aria-hidden="true">*</b></span>
          <div className="slug-input"><span>/profiles/</span><input required maxLength={160} value={slug} onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} /></div>
          <small>Lowercase letters, numbers, and single hyphens only.</small>
        </label>
        <label className="field field-wide">
          <span>Description</span>
          <textarea maxLength={5000} rows={6} value={description} onChange={(event) => setDescription(event.target.value)} />
          <small>{description.length}/5000 characters</small>
        </label>
        <label className="field">
          <span>SEO title</span>
          <input maxLength={160} value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} />
          <small>{seoTitle.length}/160 characters</small>
        </label>
        <label className="field">
          <span>SEO meta description</span>
          <textarea maxLength={320} rows={3} value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} />
          <small>{seoDescription.length}/320 characters</small>
        </label>
      </div>
      <section className="verification-box" aria-labelledby="verification-heading">
        <h2 id="verification-heading">Publication checks</h2>
        <p>Only mark these checks complete after verifying the required records. Publishing is blocked until both are confirmed.</p>
        <label className="check-field">
          <input type="checkbox" checked={adultVerified} onChange={(event) => setAdultVerified(event.target.checked)} />
          <span>Adult status has been verified.</span>
        </label>
        <label className="check-field">
          <input type="checkbox" checked={consentDocumented} onChange={(event) => setConsentDocumented(event.target.checked)} />
          <span>Voluntary consent and authorization to publish are documented.</span>
        </label>
      </section>
      {profile ? (
        <ImageManager profileId={profile.id} />
      ) : (
        <section className="verification-box image-manager">
          <h2>Profile images</h2>
          <p>Save this draft first, then reopen it to upload and manage its photos.</p>
        </section>
      )}
      <div className="form-actions">
        <button type="button" className="button button-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button button-dark" disabled={saving}>{saving ? "Saving…" : "Save draft"}</button>
      </div>
    </form>
  );
}

function ImageManager({ profileId }: { profileId: string }) {
  const [images, setImages] = useState<ProfileImage[]>([]);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi.getProfileImages(profileId)
      .then((result) => { if (active) setImages(result); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load profile images."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [profileId, refreshKey]);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    Promise.all(images.map(async (image) => {
      const url = await adminApi.getImagePreviewUrl(image.id);
      urls.push(url);
      return [image.id, url] as const;
    }))
      .then((entries) => {
        if (active) setPreviewUrls(Object.fromEntries(entries));
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load image previews.");
      });
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  const upload = async () => {
    if (!file) {
      setError("Choose an image to upload.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      await adminApi.uploadProfileImage(profileId, file, altText.trim(), isPrimary);
      setFile(null);
      setAltText("");
      setIsPrimary(false);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (image: ProfileImage) => {
    if (!window.confirm("Delete this image? This cannot be undone.")) return;
    setError("");
    try {
      await adminApi.deleteProfileImage(image.id);
      setImages((current) => current.filter((item) => item.id !== image.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image deletion failed.");
    }
  };

  const makePrimary = async (image: ProfileImage) => {
    setError("");
    try {
      await adminApi.setPrimaryImage(image.id, image.sort_order);
      setRefreshKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not set the primary image.");
    }
  };

  return (
    <section className="verification-box image-manager" aria-labelledby="profile-images-heading">
      <div className="image-manager-heading">
        <div>
          <h2 id="profile-images-heading">Profile images</h2>
          <p>Images are private until the profile is published. JPEG, PNG, or WebP; maximum 15 MB each.</p>
        </div>
        <span className="image-count">{images.length} {images.length === 1 ? "image" : "images"}</span>
      </div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <div className="image-upload-form">
        <label className="field">
          <span>Choose an image</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <label className="field">
          <span>Image description (alt text)</span>
          <input maxLength={300} value={altText} onChange={(event) => setAltText(event.target.value)} />
        </label>
        <label className="check-field">
          <input type="checkbox" checked={isPrimary} onChange={(event) => setIsPrimary(event.target.checked)} />
          <span>Set as the primary profile image.</span>
        </label>
        <button className="button button-dark" type="button" onClick={() => void upload()} disabled={uploading || !file}>
          {uploading ? "Uploading…" : "Upload image"}
        </button>
      </div>
      {loading ? <p className="muted">Loading images…</p> : images.length ? (
        <div className="image-grid">
          {images.map((image) => (
            <article className="image-card" key={image.id}>
              {previewUrls[image.id]
                ? <img src={previewUrls[image.id]} alt={image.alt_text || "Profile image preview"} loading="lazy" />
                : <div className="image-placeholder" aria-label="Loading image preview">Loading preview…</div>}
              <div className="image-card-details">
                <span>{image.is_primary ? "Primary image" : image.alt_text || "No description"}</span>
                <small>{(image.byte_size / 1024 / 1024).toFixed(2)} MB</small>
              </div>
              <div className="image-card-actions">
                {!image.is_primary && (
                  <button type="button" className="button button-small button-outline" onClick={() => void makePrimary(image)}>Make primary</button>
                )}
                <button type="button" className="button button-small button-danger" onClick={() => void remove(image)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="muted">No images uploaded for this profile yet.</p>}
    </section>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
