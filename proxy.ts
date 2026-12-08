import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function detectLocale(acceptLanguage: string | null): "en" | "by" | "pl" {
  if (!acceptLanguage) return "en";
  const ranked = acceptLanguage
    .split(",")
    .map((entry, index) => {
      const [rawTag, ...params] = entry.trim().split(";");
      const tag = (rawTag ?? "").toLowerCase();
      const qParam = params.find((part) => part.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { tag, q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const { tag } of ranked) {
    if (tag === "be" || tag.startsWith("be-")) return "by";
    if (tag === "pl" || tag.startsWith("pl-")) return "pl";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return "en";
}

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const locale = detectLocale(request.headers.get("accept-language"));
    const response = NextResponse.redirect(new URL(`/${locale}`, request.url));
    response.headers.set("Vary", "Accept-Language");
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/",
};
