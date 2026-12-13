import { SERVICES_BY_SLUG, SERVICES_CATALOG } from "../content/services.js";
import { siteConfig } from "../content/site.js";

const DEFAULT_SITE_URL = "https://afrinit-portfolio.fly.dev";

const env =
  typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

export const normalizeSiteUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== "string") return DEFAULT_SITE_URL;
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed.startsWith("https://")) {
    return DEFAULT_SITE_URL;
  }
  return trimmed;
};

export const SITE_URL = normalizeSiteUrl(env.VITE_SITE_URL);
export const GOOGLE_SITE_VERIFICATION = (env.VITE_GOOGLE_SITE_VERIFICATION || "").trim();

const DEFAULT_OG_IMAGE = "/logo.jpg";
const DEFAULT_OG_ALT = "AZZMAR — Software Development Company in Kisumu, Kenya";

const STATIC_ROUTES = {
  home: {
    path: "/",
    title: "Software Development Company in Kisumu, Kenya | AZZMAR",
    description:
      "Looking for reliable software developers in Kisumu, Kenya? We build custom software, professional websites, web applications and digital solutions that help businesses grow.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: null,
  },
  about: {
    path: "/about",
    title: "About AZZMAR | Software Developers in Kisumu & Nairobi, Kenya",
    description:
      "Meet the five co-founders behind AZZMAR, a software development company in Kisumu and Nairobi, Kenya delivering custom software with 100% client IP ownership.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "About Us",
  },
  solutions: {
    path: "/solutions",
    title: "Software Development Services & Tech Solutions in Kisumu | AZZMAR",
    description:
      "Explore AZZMAR's software development services in Kisumu and Kenya: website design, custom software, web apps, mobile apps, SaaS, UI/UX design, and IT consulting.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Services & Solutions",
  },
  projects: {
    path: "/projects",
    title: "Software Projects & Web Platforms Built in Kenya | AZZMAR",
    description:
      "Explore web applications, business management systems, legal websites, and digital platforms engineered by AZZMAR software developers in Kisumu and Nairobi.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Our Work",
  },
  partners: {
    path: "/partners",
    title: "Technology Partnerships & Venture Co-Creation in Kenya | AZZMAR",
    description:
      "Partner with AZZMAR in Kisumu and Nairobi for dedicated software engineering, venture co-creation, enterprise systems modernization, and API integrations.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Partners",
  },
  impact: {
    path: "/impact",
    title: "Engineering Impact & Milestones Across Kenya | AZZMAR",
    description:
      "See AZZMAR's track record: 20+ software products shipped by five co-founders across Kisumu, Nairobi, Western Kenya, and remote collaborations.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Impact & Milestones",
  },
  team: {
    path: "/team",
    title: "Our Co-Founders & Engineering Team in Kisumu & Nairobi | AZZMAR",
    description:
      "Meet AZZMAR's five software engineering co-founders in Kisumu and Nairobi, Kenya specializing in full-stack web apps, Go, JavaScript, DevOps, QA, and UI/UX.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Our Team",
  },
  faq: {
    path: "/faq",
    title: "Software Development FAQ | Kisumu & Kenya | AZZMAR",
    description:
      "Answers to common questions about working with AZZMAR in Kisumu and Kenya: custom software services, IP code ownership, project process, and remote delivery.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "FAQ",
  },
  quote: {
    path: "/quote",
    title: "Request a Software or Website Quote in Kisumu, Kenya | AZZMAR",
    description:
      "Request a tailored quote from AZZMAR for website design, custom software, web applications, mobile apps, or IT consulting in Kisumu and across Kenya.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Request a Quote",
  },
  contact: {
    path: "/contact",
    title: "Contact AZZMAR | Software & IT Company in Kisumu, Kenya",
    description:
      "Contact AZZMAR in Kisumu, Nairobi, or remotely via afrinit.tech@gmail.com to discuss custom software, business website development, or IT consulting.",
    robots: "index, follow",
    ogType: "website",
    breadcrumb: "Contact",
  },
  admin: {
    path: "/admin",
    title: "Admin Sign In | AZZMAR",
    description: "AZZMAR administrative sign-in portal.",
    robots: "noindex, nofollow",
    ogType: "website",
    breadcrumb: null,
  },
  "not-found": {
    path: null,
    title: "Page Not Found (404) | AZZMAR",
    description: "The requested page could not be found on AZZMAR.",
    robots: "noindex, follow",
    ogType: "website",
    breadcrumb: null,
  },
};

export const ROUTE_ALIASES = {
  people: "/team",
  "get-a-quote": "/quote",
  services: "/solutions",
};

export function resolveRouteFromPath(pathname = "/") {
  const clean = pathname.replace(/^\/+|\/+$/g, "");
  if (!clean) {
    return { routeKey: "home", serviceSlug: null, canonicalPath: "/" };
  }
  if (clean.startsWith("services/")) {
    const slug = clean.slice("services/".length);
    if (SERVICES_BY_SLUG[slug]) {
      return {
        routeKey: "service",
        serviceSlug: slug,
        canonicalPath: `/services/${slug}`,
      };
    }
    return { routeKey: "not-found", serviceSlug: null, canonicalPath: null };
  }
  if (STATIC_ROUTES[clean] && clean !== "not-found") {
    return {
      routeKey: clean,
      serviceSlug: null,
      canonicalPath: STATIC_ROUTES[clean].path,
    };
  }
  return { routeKey: "not-found", serviceSlug: null, canonicalPath: null };
}

export function getRouteMetadata(routeKey, serviceSlug = null, siteUrl = SITE_URL) {
  if (routeKey === "service" && serviceSlug && SERVICES_BY_SLUG[serviceSlug]) {
    const svc = SERVICES_BY_SLUG[serviceSlug];
    return {
      routeKey: "service",
      serviceSlug,
      path: svc.path,
      canonicalUrl: `${siteUrl}${svc.path}`,
      title: svc.seoTitle,
      description: svc.metaDescription,
      robots: "index, follow",
      ogType: "website",
      ogImage: `${siteUrl}${svc.image?.src || DEFAULT_OG_IMAGE}`,
      ogImageAlt: svc.image?.alt || DEFAULT_OG_ALT,
      breadcrumb: svc.name,
      parentBreadcrumb: { name: "Services", path: "/solutions" },
    };
  }

  const meta = STATIC_ROUTES[routeKey] || STATIC_ROUTES["not-found"];
  return {
    routeKey: STATIC_ROUTES[routeKey] ? routeKey : "not-found",
    serviceSlug: null,
    path: meta.path,
    canonicalUrl: meta.path ? `${siteUrl}${meta.path}` : null,
    title: meta.title,
    description: meta.description,
    robots: meta.robots,
    ogType: meta.ogType || "website",
    ogImage: `${siteUrl}${DEFAULT_OG_IMAGE}`,
    ogImageAlt: DEFAULT_OG_ALT,
    breadcrumb: meta.breadcrumb,
    parentBreadcrumb: null,
  };
}

export function getAllSeoEntries(siteUrl = SITE_URL) {
  const staticEntries = Object.keys(STATIC_ROUTES).map((key) =>
    getRouteMetadata(key, null, siteUrl)
  );
  const serviceEntries = SERVICES_CATALOG.map((svc) =>
    getRouteMetadata("service", svc.slug, siteUrl)
  );
  return [...staticEntries, ...serviceEntries];
}

export function getIndexablePaths() {
  const staticPaths = Object.entries(STATIC_ROUTES)
    .filter(([, meta]) => meta.robots.startsWith("index") && meta.path)
    .map(([, meta]) => meta.path);
  const servicePaths = SERVICES_CATALOG.map((svc) => svc.path);
  return [...staticPaths, ...servicePaths];
}

function buildOrganizationSchema(siteUrl) {
  return {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "AZZMAR",
    alternateName: "azzmar",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/logo.jpg`,
    },
    email: "mailto:afrinit.tech@gmail.com",
    sameAs: ["https://github.com/AFRINIT-TECH", "https://www.linkedin.com/company/afrinit/"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kisumu",
      addressRegion: "Kisumu County",
      addressCountry: "KE",
    },
    areaServed: [
      { "@type": "City", name: "Kisumu" },
      { "@type": "City", name: "Nairobi" },
      { "@type": "Country", name: "Kenya" },
    ],
    founder: (siteConfig.team?.members || []).map((member) => ({
      "@type": "Person",
      name: member.name,
      jobTitle: member.title,
    })),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "afrinit.tech@gmail.com",
      areaServed: "KE",
      availableLanguage: ["English"],
    },
  };
}

function buildLocalBusinessSchema(siteUrl) {
  return {
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#localbusiness`,
    name: "AZZMAR",
    alternateName: "azzmar",
    description:
      "Software development company in Kisumu and Nairobi, Kenya building custom software, business websites, web applications, mobile apps, SaaS platforms, UI/UX design, and IT consulting.",
    url: siteUrl,
    image: `${siteUrl}/logo.jpg`,
    email: "mailto:afrinit.tech@gmail.com",
    sameAs: ["https://github.com/AFRINIT-TECH", "https://www.linkedin.com/company/afrinit/"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kisumu",
      addressRegion: "Kisumu County",
      addressCountry: "KE",
    },
    areaServed: [
      { "@type": "City", name: "Kisumu" },
      { "@type": "AdministrativeArea", name: "Kisumu County" },
      { "@type": "City", name: "Nairobi" },
      { "@type": "Country", name: "Kenya" },
    ],
    parentOrganization: { "@id": `${siteUrl}/#organization` },
  };
}

function buildWebsiteSchema(siteUrl) {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "AZZMAR",
    alternateName: "azzmar",
    url: siteUrl,
    inLanguage: "en-KE",
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

function buildBreadcrumbSchema(meta, siteUrl) {
  if (!meta.breadcrumb || !meta.canonicalUrl) return null;
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${siteUrl}/`,
    },
  ];
  if (meta.parentBreadcrumb) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: meta.parentBreadcrumb.name,
      item: `${siteUrl}${meta.parentBreadcrumb.path}`,
    });
    items.push({
      "@type": "ListItem",
      position: 3,
      name: meta.breadcrumb,
      item: meta.canonicalUrl,
    });
  } else {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: meta.breadcrumb,
      item: meta.canonicalUrl,
    });
  }

  return {
    "@type": "BreadcrumbList",
    "@id": `${meta.canonicalUrl}#breadcrumb`,
    itemListElement: items,
  };
}

export function buildStructuredData(routeKey, serviceSlug = null, siteUrl = SITE_URL) {
  const meta = getRouteMetadata(routeKey, serviceSlug, siteUrl);
  if (meta.routeKey === "admin" || meta.routeKey === "not-found") {
    return null;
  }

  const graph = [buildOrganizationSchema(siteUrl), buildWebsiteSchema(siteUrl)];

  if (meta.routeKey === "home" || meta.routeKey === "contact") {
    graph.push(buildLocalBusinessSchema(siteUrl));
  }

  const breadcrumb = buildBreadcrumbSchema(meta, siteUrl);
  if (breadcrumb) {
    graph.push(breadcrumb);
  }

  if (meta.routeKey === "service" && serviceSlug && SERVICES_BY_SLUG[serviceSlug]) {
    const svc = SERVICES_BY_SLUG[serviceSlug];
    graph.push({
      "@type": "Service",
      "@id": `${meta.canonicalUrl}#service`,
      name: svc.name,
      serviceType: svc.name,
      description: svc.metaDescription,
      url: meta.canonicalUrl,
      provider: { "@id": `${siteUrl}/#organization` },
      areaServed: [
        { "@type": "City", name: "Kisumu" },
        { "@type": "City", name: "Nairobi" },
        { "@type": "Country", name: "Kenya" },
      ],
    });
  }

  if (meta.routeKey === "solutions") {
    graph.push({
      "@type": "OfferCatalog",
      "@id": `${meta.canonicalUrl}#catalog`,
      name: "AZZMAR Software Development Services",
      url: meta.canonicalUrl,
      itemListElement: SERVICES_CATALOG.map((svc, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Service",
          name: svc.name,
          description: svc.metaDescription,
          url: `${siteUrl}${svc.path}`,
          provider: { "@id": `${siteUrl}/#organization` },
        },
      })),
    });
  }

  if (meta.routeKey === "faq") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${meta.canonicalUrl}#faq`,
      mainEntity: (siteConfig.faq?.questions || []).map((q) => ({
        "@type": "Question",
        name: q.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: q.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function upsertMetaTag(attrName, attrValue, content) {
  if (typeof document === "undefined") return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLinkTag(rel, href) {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function applyRouteSeo(routeKey, serviceSlug = null) {
  if (typeof document === "undefined") return;
  const meta = getRouteMetadata(routeKey, serviceSlug, SITE_URL);

  document.title = meta.title;
  upsertMetaTag("name", "description", meta.description);
  upsertMetaTag("name", "robots", meta.robots);
  upsertMetaTag("name", "author", "AZZMAR");

  if (GOOGLE_SITE_VERIFICATION) {
    upsertMetaTag("name", "google-site-verification", GOOGLE_SITE_VERIFICATION);
  }

  upsertLinkTag("canonical", meta.canonicalUrl);

  upsertMetaTag("property", "og:title", meta.title);
  upsertMetaTag("property", "og:description", meta.description);
  upsertMetaTag("property", "og:url", meta.canonicalUrl || SITE_URL);
  upsertMetaTag("property", "og:type", meta.ogType);
  upsertMetaTag("property", "og:site_name", "AZZMAR");
  upsertMetaTag("property", "og:locale", "en_KE");
  upsertMetaTag("property", "og:image", meta.ogImage);
  upsertMetaTag("property", "og:image:alt", meta.ogImageAlt);

  upsertMetaTag("name", "twitter:card", "summary_large_image");
  upsertMetaTag("name", "twitter:title", meta.title);
  upsertMetaTag("name", "twitter:description", meta.description);
  upsertMetaTag("name", "twitter:image", meta.ogImage);

  const structuredData = buildStructuredData(routeKey, serviceSlug, SITE_URL);
  const existingJsonLd = document.getElementById("azzmar-jsonld");
  if (!structuredData) {
    if (existingJsonLd) existingJsonLd.remove();
    return;
  }

  const scriptEl = existingJsonLd || document.createElement("script");
  scriptEl.id = "azzmar-jsonld";
  scriptEl.type = "application/ld+json";
  scriptEl.textContent = JSON.stringify(structuredData);
  if (!existingJsonLd) {
    document.head.appendChild(scriptEl);
  }
}
