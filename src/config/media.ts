export type MediaMode = "local" | "remote";

export const mediaConfig: {
  mode: MediaMode;
  remoteBaseUrl: string;
} = {
  // Local static images live in public/images and deploy with the site (no R2 billing required).
  // When R2 is enabled, change this to "remote" and set remoteBaseUrl to the media domain,
  // then point the image src values in src/data/localImages.ts at the R2 media URLs.
  mode: "local",
  remoteBaseUrl: "",
};

export function isRemoteImage(src: string): boolean {
  return mediaConfig.mode === "remote" || /^https?:\/\//i.test(src);
}

export function resolveImageSrc(src: string, width?: number): string {
  if (!isRemoteImage(src)) return src;

  const base = mediaConfig.remoteBaseUrl
    ? new URL(mediaConfig.remoteBaseUrl)
    : undefined;
  const url = new URL(src, base);
  if (width) url.searchParams.set("width", String(width));
  return url.toString();
}
