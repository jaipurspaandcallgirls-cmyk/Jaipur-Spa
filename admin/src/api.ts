export type ProfileStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Profile {
  id: string;
  title: string;
  slug: string;
  description: string;
  seo_title: string;
  seo_description: string;
  status: ProfileStatus;
  adult_verified: boolean;
  consent_documented: boolean;
  published_at: string | null;
  updated_at: string;
}

export interface ProfileInput {
  title: string;
  slug: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  adultVerified: boolean;
  consentDocumented: boolean;
}

export interface ProfileImage {
  id: string;
  profile_id: string;
  object_key: string;
  media_url: string;
  alt_text: string;
  mime_type: string;
  byte_size: number;
  sort_order: number;
  is_primary: boolean;
}

export interface DashboardData {
  published_profiles: number;
  draft_profiles: number;
  archived_profiles: number;
  totalImages: number;
  recent: Array<{ id: string; action: string; entity_type: string; created_at: string }>;
}

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

async function getImagePreviewUrl(imageId: string): Promise<string> {
  if (!apiUrl) {
    throw new Error("Admin API is not configured. Set VITE_API_URL and restart the admin app.");
  }
  const response = await fetch(`${apiUrl}/v1/admin/images/${encodeURIComponent(imageId)}/content`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(response.status === 401
      ? "Cloudflare Access login is required to preview this image."
      : `Could not load image preview (${response.status}).`);
  }
  return URL.createObjectURL(await response.blob());
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiUrl) {
    throw new Error("Admin API is not configured. Set VITE_API_URL and restart the admin app.");
  }

  const response = await fetch(`${apiUrl}/v1/admin${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const body = await response.json() as { data?: T; error?: string };

  if (!response.ok) {
    const message = response.status === 401
      ? "Cloudflare Access login is required. Sign in with an authorized admin account."
      : response.status === 403
        ? "Your account is not authorized to manage profiles."
        : body.error || `Request failed (${response.status}).`;
    throw new Error(message);
  }

  if (!body || !("data" in body)) {
    throw new Error("The API returned an unexpected response.");
  }
  return body.data as T;
}

export const adminApi = {
  getDashboard: () => request<DashboardData>("/dashboard"),
  getProfiles: () => request<Profile[]>("/profiles"),
  createProfile: (profile: ProfileInput) =>
    request<Profile>("/profiles", { method: "POST", body: JSON.stringify(profile) }),
  updateProfile: (id: string, profile: ProfileInput) =>
    request<Profile>(`/profiles/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(profile),
    }),
  getProfileImages: (profileId: string) =>
    request<ProfileImage[]>(`/images?profileId=${encodeURIComponent(profileId)}`),
  getImagePreviewUrl,
  uploadProfileImage: (profileId: string, file: File, altText: string, isPrimary: boolean) => {
    const form = new FormData();
    form.append("profileId", profileId);
    form.append("file", file);
    form.append("altText", altText);
    form.append("isPrimary", String(isPrimary));
    return request<ProfileImage>("/images/upload", { method: "POST", body: form });
  },
  deleteProfileImage: (id: string) =>
    request<{ deleted: boolean }>(`/images/${encodeURIComponent(id)}`, { method: "DELETE" }),
  setPrimaryImage: (id: string, sortOrder: number) =>
    request<ProfileImage>(`/images/${encodeURIComponent(id)}/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ sortOrder, isPrimary: true }),
    }),
  publishProfile: (id: string) =>
    request<Profile>(`/profiles/${encodeURIComponent(id)}/publish`, { method: "POST" }),
  unpublishProfile: (id: string) =>
    request<Profile>(`/profiles/${encodeURIComponent(id)}/unpublish`, { method: "POST" }),
  archiveProfile: (id: string) =>
    request<Profile>(`/profiles/${encodeURIComponent(id)}/archive`, { method: "POST" }),
  restoreProfile: (id: string) =>
    request<Profile>(`/profiles/${encodeURIComponent(id)}/restore`, { method: "POST" }),
};
