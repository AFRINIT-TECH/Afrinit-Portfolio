import { useState, useEffect, useRef, useCallback } from "react";
import { Header, Footer } from "@/components/layout";
import { AdminSessionConsent } from "@/components/layout/AdminSessionConsent";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { Loader } from "@/components/ui/Loader";
import { siteConfig } from "@/content/site";
import { AdminPage } from "@/components/pages/AdminPage";
import {
  Hero,
  About,
  Solutions,
  Impact,
  Team,
  Contact,
  Projects,
  Faq,
  Partners,
  Quote,
} from "@/components/sections";

const PAGE_COMPONENTS = {
  home: Hero,
  about: About,
  solutions: Solutions,
  impact: Impact,
  team: Team,
  contact: Contact,
  projects: Projects,
  faq: Faq,
  partners: Partners,
  quote: Quote,
  admin: AdminPage,
  // Backwards compatibility alias
  people: Team,
};

const PAGE_LOAD_DELAY_MS = 350;

const getInitialPage = () => {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (!path) return "home";
  if (path === "people") return "team";
  if (path === "get-a-quote") return "quote";
  if (PAGE_COMPONENTS[path]) return path;
  return "home";
};

function App() {
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [navParams, setNavParams] = useState(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const currentPageRef = useRef(currentPage);
  const navTimerRef = useRef(null);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const transitionToPage = useCallback((targetPage, { pushHistory }) => {
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
    }
    setIsPageLoading(true);
    navTimerRef.current = setTimeout(() => {
      setCurrentPage(targetPage);
      if (pushHistory) {
        history.pushState(
          { page: targetPage },
          "",
          "/" + (targetPage === "home" ? "" : targetPage)
        );
      }
      window.scrollTo(0, 0);
      setIsPageLoading(false);
      navTimerRef.current = null;
    }, PAGE_LOAD_DELAY_MS);
  }, []);

  // Handle browser back/forward and initial URL sync
  useEffect(() => {
    const initial = getInitialPage();
    history.replaceState(
      { page: initial },
      "",
      "/" + (initial === "home" ? "" : initial)
    );

    const handlePopState = (event) => {
      const rawPage = event.state?.page || getInitialPage();
      const targetPage = rawPage === "people" ? "team" : rawPage;
      if (targetPage !== currentPageRef.current) {
        transitionToPage(targetPage, { pushHistory: false });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [transitionToPage]);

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
    }, 60);

    return () => {
      clearTimeout(timeout);
      observer?.disconnect();
    };
  }, [currentPage, isPageLoading]);

  const navigateTo = (page, params = null) => {
    // Normalise any legacy "people" call to "team"
    const targetPage = page === "people" ? "team" : page;
    setNavParams(params);
    if (targetPage === currentPageRef.current) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    transitionToPage(targetPage, { pushHistory: true });
  };

  const PageComponent = PAGE_COMPONENTS[currentPage] || Hero;
  const isAdminPage = currentPage === "admin";
  const headerSpacerHeight = siteConfig.maintenanceBanner?.enabled
    ? "h-[116px] sm:h-[120px]"
    : "h-[79px]";

  return (
    <div className="min-h-screen bg-white font-body text-black antialiased flex flex-col selection:bg-[#6d001a] selection:text-white">
      <Header currentPage={currentPage} onNavigate={navigateTo} />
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
              <PageComponent onNavigate={navigateTo} navParams={navParams} />
            </div>
          )}
        </main>
      </div>
      <Footer onNavigate={navigateTo} currentPage={currentPage} />
      {isAdminPage ? <AdminSessionConsent /> : <CookieConsent />}
    </div>
  );
}

export default App;
