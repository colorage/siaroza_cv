export function isPreviewBranch(): boolean {
  return process.env.VERCEL_GIT_COMMIT_REF === "preview";
}

export function getSiteUrl(): string {
  if (isPreviewBranch()) {
    return "https://preview.siaroza.com";
  }
  if (process.env.VERCEL_ENV === "production") {
    return "https://www.siaroza.com";
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
