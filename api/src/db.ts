import { neon } from "@neondatabase/serverless";

export interface Bindings {
  DATABASE_URL: string;
  PUBLIC_APP_ORIGIN?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUDIENCE?: string;
  LOCAL_DEV_AUTH?: string;
  R2_ACCOUNT_ID?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  R2_BUCKET_NAME?: string;
  MEDIA_DOMAIN?: string;
  R2_BUCKET?: R2Bucket;
}

export function createDatabase(databaseUrl: string) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(databaseUrl);
}
