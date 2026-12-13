import { Suspense, lazy, useState, useEffect, useRef, useCallback } from "react";
import { Header, Footer } from "@/components/layout";
import { AdminSessionConsent } from "@/components/layout/AdminSessionConsent";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { Loader } from "@/components/ui/Loader";
import { siteConfig } from "@/content/site";
import { Hero } from "@/components/sections/Hero";
import {
  ROUTE_ALIASES,
  applyRouteSeo,
  resolveRouteFromPath,
} from "@/lib/seo";
import { initAnalytics, trackPageView } from "@/lib/analytics";

const About = lazy(() => import("@/components/sections/About"));
const Solutions = lazy(() => import("@/components/sections/Solutions"));
const ServiceDetail = lazy(() => import("@/components/sections/ServiceDetail"));
const Impact = lazy(() => import("@/components/sections/Impact"));
const Team = lazy(() => import("@/components/sections/Team"));
const Contact = lazy(() => import("@/components/sections/Contact"));
const Projects = lazy(() => import("@/components/sections/Projects"));
const Faq = lazy(() => import("@/components/sections/Faq"));
const Partners = lazy(() => import("@/components/sections/Partners"));
const Quote = lazy(() => import("@/components/sections/Quote"));
const AdminPage = lazy(() =>
  import("@/components/pages/AdminPage").then((mod) => ({
    default: mod.AdminPage,
  }))
);
const NotFound = lazy(() => import("@/components/pages/NotFound"));

const PAGE_COMPONENTS = {
  home: Hero,
  about: About,
  solutions: Solutions,
  service: ServiceDetail,
  impact: Impact,
  team: Team,
  contact: Contact,
  projects: Projects,
  faq: Faq,
  partners: Partners,
  quote: Quote,
  admin: AdminPage,
  "not-found": NotFound,
};

const PAGE_LOAD_DELAY_MS = 100;

const parseRouteState = (pathname) => {
  const clean = (pathname || "/").replace(/^\/+|\/+$/g, "");
  if (clean && ROUTE_ALIASES[clean]) {
    return {
      ...resolveRouteFromPath(ROUTE_ALIASES[clean]),
      aliasedFrom: clean,
    };
  }
  return {
    ...resolveRouteFromPath(pathname),
    aliasedFrom: null,
  };
};

const resolveTargetToRoute = (target) => {
  if (!target || target === "home" || target === "/") {
    return { routeKey: "home", serviceSlug: null, path: "/" };
  }
  const clean = target.replace(/^\/+|\/+$/g, "");
  if (ROUTE_ALIASES[clean]) {
    const resolved = resolveRouteFromPath(ROUTE_ALIASES[clean]);
    return {
      routeKey: resolved.routeKey,
      serviceSlug: resolved.serviceSlug,
      path: resolved.canonicalPath || "/",
    };
  }
  const resolved = resolveRouteFromPath(`/${clean}`);
  return {
    routeKey: resolved.routeKey,
    serviceSlug: resolved.serviceSlug,
    path: resolved.canonicalPath || `/${clean}`,
  };
};

const getInitialRoute = () => {
  if (typeof window === "undefined") {
    return { routeKey: "home", serviceSlug: null, canonicalPath: "/" };
  }
  return parseRouteState(window.location.pathname);
};

function App() {
  const [routeState, setRouteState] = useState(getInitialRoute);
  const [navParams, setNavParams] = useState(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const routeRef = useRef(routeState);
  const navTimerRef = useRef(null);

  useEffect(() => {
    routeRef.current = routeState;
  }, [routeState]);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    applyRouteSeo(routeState.routeKey, routeState.serviceSlug);
    if (typeof window !== "undefined") {
      trackPageView(window.location.pathname, document.title);
    }
  }, [routeState.routeKey, routeState.serviceSlug]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const transitionToRoute = useCallback((nextRoute, { pushHistory, targetPath }) => {
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
    }
    setIsPageLoading(true);
    navTimerRef.current = setTimeout(() => {
      setRouteState(nextRoute);
      if (pushHistory && typeof window !== "undefined") {
        history.pushState(
          { routeKey: nextRoute.routeKey, serviceSlug: nextRoute.serviceSlug },
          "",
          targetPath
        );
      }
      window.scrollTo(0, 0);
      setIsPageLoading(false);
      navTimerRef.current = null;
    }, PAGE_LOAD_DELAY_MS);
  }, []);

  // Handle browser back/forward and initial canonical URL sync (without overwriting 404 paths)
  useEffect(() => {
    const initial = getInitialRoute();
    if (initial.aliasedFrom && initial.canonicalPath) {
      history.replaceState(
        { routeKey: initial.routeKey, serviceSlug: initial.serviceSlug },
        "",
        initial.canonicalPath
      );
    } else {
      history.replaceState(
        { routeKey: initial.routeKey, serviceSlug: initial.serviceSlug },
        "",
        window.location.pathname || "/"
      );
    }

    const handlePopState = () => {
      const next = getInitialRoute();
      if (
        next.routeKey !== routeRef.current.routeKey ||
        next.serviceSlug !== routeRef.current.serviceSlug
      ) {
        transitionToRoute(next, {
          pushHistory: false,
          targetPath: window.location.pathname || "/",
        });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [transitionToRoute]);

  // Initialize viewport scroll animations
  useEffect(() => {
    if (isPageLoading) return undefined;

    let observer;
    const timeout = setTimeout(() => {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-viewport");
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );

      const elements = document.querySelectorAll(".viewport-animation");
      elements.forEach((el) => observer.observe(el));
    }, 40);

    return () => {
      clearTimeout(timeout);
      observer?.disconnect();
    };
  }, [routeState.routeKey, routeState.serviceSlug, isPageLoading]);

  const navigateTo = (target, params = null) => {
    const next = resolveTargetToRoute(target);
    setNavParams(params);
    if (
      next.routeKey === routeRef.current.routeKey &&
      next.serviceSlug === routeRef.current.serviceSlug
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    transitionToRoute(
      {
        routeKey: next.routeKey,
        serviceSlug: next.serviceSlug,
        canonicalPath: next.path,
      },
      { pushHistory: true, targetPath: next.path }
    );
  };

  const PageComponent = PAGE_COMPONENTS[routeState.routeKey] || NotFound;
  const isAdminPage = routeState.routeKey === "admin";
  const headerSpacerHeight = siteConfig.maintenanceBanner?.enabled
    ? "h-[116px] sm:h-[120px]"
    : "h-[79px]";

  return (
    <div className="min-h-screen bg-white font-body text-black antialiased flex flex-col selection:bg-[#6d001a] selection:text-white">
      <Header currentPage={routeState.routeKey} onNavigate={navigateTo} />
      <div
        aria-hidden="true"
        className={`shrink-0 ${headerSpacerHeight}`}
        style={{ height: "var(--header-height)" }}
      />
      <div className="flex-1">
        <main className="overflow-hidden bg-white text-black">
          {isPageLoading ? (
            <div className="flex min-h-[65vh] w-full items-center justify-center bg-white">
              <Loader />
            </div>
          ) : (
            <div className="page-view">
              <Suspense
                fallback={
                  <div className="flex min-h-[65vh] w-full items-center justify-center bg-white">
                    <Loader />
                  </div>
                }
              >
                <PageComponent
                  onNavigate={navigateTo}
                  navParams={navParams}
                  serviceSlug={routeState.serviceSlug}
                />
              </Suspense>
            </div>
          )}
        </main>
      </div>
      <Footer onNavigate={navigateTo} currentPage={routeState.routeKey} />
      {isAdminPage ? <AdminSessionConsent /> : <CookieConsent />}
    </div>
  );
}

export default App;
