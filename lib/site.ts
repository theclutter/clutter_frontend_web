/** Public site settings, safe for both server and browser code. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const ANDROID_URL = process.env.NEXT_PUBLIC_ANDROID_URL || null;
export const IOS_URL = process.env.NEXT_PUBLIC_IOS_URL || null;
