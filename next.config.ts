import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Fonts for the social preview images (read from disk at request time).
  outputFileTracingIncludes: { "/**/opengraph-image*": ["./src/lib/og/fonts/*.ttf"] },
  // Career page images (admin upload, max 4 MB); Vercel itself stops at 4.5 MB per request.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/career-media/**" }],
  },
  async redirects() {
    return [
      // Old job subdomain (F21): everything goes to the new job board.
      { source: "/:path*", has: [{ type: "host", value: "jobs.recrewted.de" }], destination: "https://recrewted.de/jobs", permanent: true },
      // The new site lives on recrewted.de without www; old links to www.recrewted.de are forwarded by Vercel (domain redirect).
      // Old pages (sitemap of the old www.recrewted.de, 07.12.2026). Test pages (/a, /form-test, /404) are left to 404.
      { source: "/home", destination: "/", permanent: true },
      { source: "/business", destination: "/pakete", permanent: true },
      { source: "/business/:plan(starter|pro|enterprise)", destination: "/pakete", permanent: true },
      { source: "/gulp-erfolgsstory", destination: "/cases", permanent: true },
      { source: "/erfolgsgeschichte-stepin", destination: "/cases", permanent: true },
      { source: "/case-study-stepin-download", destination: "/cases", permanent: true },
      { source: "/whitepaper", destination: "/leistungen", permanent: true },
      { source: "/blog-variante-2", destination: "/", permanent: true },
      { source: "/fachkraeftemangel-in-deutschland", destination: "/leistungen", permanent: true },
      { source: "/die-zukunft-der-personalbeschaffung", destination: "/leistungen", permanent: true },
      // Old job ads on www: /<field>/<title> or /<title> – the jobs are gone, the job board is the closest page.
      { source: "/traineeship-im-onlinemarketing-mit-dem-schwerpunkt-analytics-und-technologie", destination: "/jobs", permanent: true },
      { source: "/:type(vollzeit|teilzeit|minijob|werkstudent|ausbildung|praktikum|freelance|online-marketing)/:path*", destination: "/jobs", permanent: true },
      { source: "/stellenangebote", destination: "/jobs", permanent: true },
      { source: "/karriere", destination: "/jobs", permanent: true },
      { source: "/kontaktformular", destination: "/kontakt", permanent: true },
      { source: "/leistung", destination: "/leistungen", permanent: true },
      { source: "/preise", destination: "/pakete", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Nothing may be framed – except the job widget, which customers embed on their own sites,
      // and the editor preview, which only our own pages embed.
      {
        source: "/((?!widget/|vorschau/).*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
      { source: "/widget/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] },
      {
        source: "/vorschau/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
