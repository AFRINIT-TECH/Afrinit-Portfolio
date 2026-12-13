import { useState, useEffect, useRef } from "react";
import { siteConfig } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/AppLink";

export const MobileMenu = ({ currentPage, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  // Keyboard navigation: Escape key closes menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Click outside detection: Closes dropdown when clicking/tapping anywhere outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        closeMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  const navItems = siteConfig.navigation.links || [];

  return (
    <div className="lg:hidden relative">
      {/* Hamburger Toggle Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        className={`grid h-11 w-11 place-items-center rounded-full border transition-all cursor-pointer ${
          isOpen
            ? "border-[#6d001a] bg-[#6d001a] text-white shadow-md scale-102"
            : "border-black/15 text-black bg-white hover:bg-white hover:border-[#6d001a]"
        }`}
      >
        <span className="relative h-4 w-5">
          {isOpen ? (
            <>
              <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 rotate-45 bg-current transition-transform duration-300" />
              <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 -rotate-45 bg-current transition-transform duration-300" />
            </>
          ) : (
            <>
              <span className="absolute left-0 top-0.5 h-0.5 w-5 bg-current transition-all duration-300" />
              <span className="absolute left-0 top-2 h-0.5 w-3.5 bg-current transition-all duration-300" />
              <span className="absolute left-0 top-3.5 h-0.5 w-5 bg-current transition-all duration-300" />
            </>
          )}
        </span>
      </button>

      {/* Dropdown Menu Container & Backdrop */}
      {isOpen && (
        <>
          {/* Subtle dismissible backdrop overlay */}
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs transition-opacity animate-fadeIn"
            onClick={closeMenu}
            aria-hidden="true"
          />

          {/* Elevated Floating Dropdown Card */}
          <div
            ref={menuRef}
            role="menu"
            aria-label="Mobile navigation dropdown"
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(380px,calc(100vw-32px))] max-h-[calc(100vh-100px)] overflow-y-auto rounded-3xl border border-black/12 bg-white p-4 shadow-2xl backdrop-blur-xl animate-dropdown overscroll-contain text-black"
          >
            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              {navItems.map((item) => {
                const isActive =
                  currentPage === item.page ||
                  (item.page === "solutions" && currentPage === "service");
                return (
                  <AppLink
                    key={item.page}
                    to={item.page}
                    onNavigate={onNavigate}
                    onClick={closeMenu}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center min-h-[42px] px-3.5 py-2 text-sm font-semibold rounded-xl transition-all text-left cursor-pointer ${
                      isActive
                        ? "text-[#6d001a] bg-[#6d001a]/8 font-bold"
                        : "text-black hover:bg-black/[0.04]"
                    }`}
                  >
                    {item.label}
                  </AppLink>
                );
              })}
            </nav>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3.5 border-t border-black/10 space-y-2.5">
              <Button
                variant={currentPage === "quote" ? "dark" : "secondary"}
                className="min-h-[44px] w-full text-xs uppercase tracking-wider"
                to="quote"
                onNavigate={onNavigate}
                onClick={closeMenu}
              >
                Request Quote
              </Button>
              <Button
                variant="primary"
                className="min-h-[46px] w-full text-xs uppercase tracking-wider"
                contentClassName="gap-2"
                to={siteConfig.navigation.cta.page || "partners"}
                onNavigate={onNavigate}
                onClick={closeMenu}
              >
                {siteConfig.navigation.cta.label}{" "}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Button>

              <div className="text-center text-[11px] text-[#525252]">
                {siteConfig.contact.email ? (
                  <p className="font-semibold text-black">{siteConfig.contact.email}</p>
                ) : null}
                <p className="mt-0.5">Kisumu • Nairobi • Remote</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MobileMenu;
