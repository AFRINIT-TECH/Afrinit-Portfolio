import { getPublicCookiePreference } from "./sessionApi";

const env =
  typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

const GA4_MEASUREMENT_ID = (env.VITE_GA4_MEASUREMENT_ID || "").trim();

let analyticsInitialized = false;

export function isAnalyticsConfigured() {
  return Boolean(GA4_MEASUREMENT_ID);
}

export function initAnalytics() {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    analyticsInitialized ||
    !GA4_MEASUREMENT_ID
  ) {
    return false;
  }

  if (getPublicCookiePreference() !== "accepted") {
    return false;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  if (!document.getElementById("azzmar-ga4-script")) {
    const script = document.createElement("script");
    script.id = "azzmar-ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GA4_MEASUREMENT_ID
    )}`;
    document.head.appendChild(script);
  }

  window.gtag("js", new Date());
  window.gtag("config", GA4_MEASUREMENT_ID, {
    send_page_view: false,
  });

  analyticsInitialized = true;
  return true;
}

export function trackPageView(pagePath, pageTitle) {
  if (typeof window === "undefined" || !GA4_MEASUREMENT_ID) return;
  if (!analyticsInitialized && !initAnalytics()) return;
  if (typeof window.gtag !== "function") return;

  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
  });
}
