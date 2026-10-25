import type { Metadata, Viewport } from "next";

// The installable Hephan app is the Academy plus Creator Studio. Its manifest
// scope is "/academy/", and these are the screens that belong inside it.
// Every other route opens in the browser when clicked from the installed app.
export const ACADEMY_APP_PATHS = [
  "/academy/dashboard",
  "/academy/sign-in",
  "/academy/studio",
  "/academy/payment",
  "/academy/marketplace/payment",
];

export function isAcademyAppPath(pathname: string) {
  return ACADEMY_APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function isStandalonePwa() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.matchMedia?.("(display-mode: fullscreen)").matches ||
    window.matchMedia?.("(display-mode: minimal-ui)").matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

/** Manifest, icons and home-screen tags for every screen that can install the app. */
export const academyAppMetadata: Metadata = {
  manifest: "/academy-manifest.json",
  icons: {
    icon: [
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Academy",
    statusBarStyle: "black-translucent",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export const academyAppViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1A1816",
};

// Registered from every in-app screen so the app works offline wherever it starts.
export const ACADEMY_SW_SCRIPT = `if ('serviceWorker' in navigator) { window.addEventListener('load', function() { var localHosts = ['localhost', '127.0.0.1', '0.0.0.0']; var isLocal = localHosts.indexOf(window.location.hostname) !== -1; navigator.serviceWorker.getRegistrations().then(function(registrations) { registrations.forEach(function(registration) { var scope = new URL(registration.scope).pathname; if (scope.indexOf('/academy/') === 0 && (isLocal || scope !== '/academy/')) registration.unregister(); }); }); if (isLocal) return; navigator.serviceWorker.register('/academy-sw.js', { scope: '/academy/' }); }); }`;
