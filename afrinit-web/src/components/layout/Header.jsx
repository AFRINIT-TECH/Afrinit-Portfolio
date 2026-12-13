import { useRef, useEffect } from "react";
import { siteConfig } from "@/content/site";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { MaintenanceBanner } from "./MaintenanceBanner";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/AppLink";

export const Header = ({ currentPage, onNavigate }) => {
  const headerRef = useRef(null);

  // Sync actual header height to document root for seamless padding across viewports
  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          "--header-height",
          `${headerRef.current.offsetHeight}px`
        );
      }
    };
    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);
    return () => window.removeEventListener("resize", updateHeaderHeight);
  }, []);

  const navItems = siteConfig.navigation.links || [];

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur-md transition-all"
    >
      <MaintenanceBanner />
      <div className="flex h-[78px] w-full items-center justify-between px-5 sm:px-8 lg:px-14">
        {/* Brand Logo */}
        <AppLink
          to="home"
          onNavigate={onNavigate}
          aria-label="AZZMAR home"
          className="flex items-center cursor-pointer transition-opacity hover:opacity-80 focus:outline-none"
        >
          <Logo />
        </AppLink>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-black"
        >
          {navItems.map((item) => {
            const isActive =
              currentPage === item.page ||
              (item.page === "solutions" && currentPage === "service");
            return (
              <AppLink
                key={item.page}
                to={item.page}
                onNavigate={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`cursor-pointer transition-colors hover:text-[#6d001a] ${
                  isActive ? "text-[#6d001a] font-bold" : "text-[#454545]"
                }`}
              >
                {item.label}
              </AppLink>
            );
          })}
        </nav>

        {/* CTA & Mobile Menu */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <Button
              variant={currentPage === "quote" ? "dark" : "secondary"}
              size="md"
              to="quote"
              onNavigate={onNavigate}
            >
              Request Quote
            </Button>
            <Button
              variant="primary"
              size="md"
              contentClassName="gap-2"
              to={siteConfig.navigation.cta.page || "partners"}
              onNavigate={onNavigate}
            >
              {siteConfig.navigation.cta.label}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </span>
            </Button>
          </div>
          <MobileMenu currentPage={currentPage} onNavigate={onNavigate} />
        </div>
      </div>
    </header>
  );
};

export default Header;
