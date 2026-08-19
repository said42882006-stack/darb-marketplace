import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "https://otr-oman.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/account", "/api/", "/login", "/register", "/forgot-password", "/verify"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
