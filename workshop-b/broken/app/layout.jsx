// ⚠️ WORKSHOP STARTER — this file is intentionally full of SEO/performance mistakes.
import "@fontsource/inter/100.css";
import "@fontsource/inter/200.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/space-grotesk/300.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/jetbrains-mono/100.css";
import "@fontsource/jetbrains-mono/300.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/400-italic.css";
import "@fontsource/jetbrains-mono/700-italic.css";
import "./globals.css";

// "Opt out of caching so the content is always fresh" 🙃
export const dynamic = "force-dynamic";

// Simulates a slow "site config" fetch on every single request (hurts TTFB)
async function getSiteConfig() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return { theme: "dark", region: "eu" };
}

export default async function RootLayout({ children }) {
  const config = await getSiteConfig();

  return (
    <html data-theme={config.theme}>
      <head>
        {/* left over from the staging environment... */}
        <meta name="robots" content="noindex, nofollow" />
        {/* render-blocking third-party style "animation pack" */}
        <link rel="stylesheet" href="/css/animate-everything.css" />
        {/* synchronous chat/analytics widget in <head> */}
        <script src="/js/chat-widget.js"></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
