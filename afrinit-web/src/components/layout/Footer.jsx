import { siteConfig } from "@/content/site";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/AppLink";

export const Footer = ({ onNavigate, currentPage }) => {
  return (
    <footer className="w-full bg-black text-white border-t border-white/10">
      {/* Top Pre-Footer Callout in Footer (shown on all pages except contact itself) */}
      {currentPage !== "contact" && (
        <div className="border-b border-white/10 px-5 py-12 sm:px-8 lg:px-14 bg-gradient-to-r from-black via-black to-[#6d001a]/20">
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Want to share your project goals with us?
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Let&apos;s explore how AZZMAR can help you build dependable software in Kisumu, Nairobi, or remotely.
              </p>
            </div>
            <Button
              variant="onDark"
              size="lg"
              className="self-start font-bold md:self-auto"
              contentClassName="gap-3"
              to="contact"
              onNavigate={onNavigate}
            >
              Get in touch
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </Button>
          </div>
        </div>
      )}

      {/* Main Footer Content */}
      <div className="w-full px-5 py-16 sm:px-8 lg:px-14">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="flex flex-col justify-between">
            <div>
              <AppLink
                to="home"
                onNavigate={onNavigate}
                aria-label="AZZMAR Home"
                className="flex items-center text-white cursor-pointer group"
              >
                <Logo variant="white" />
              </AppLink>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/90 border-l-2 border-[#6d001a] pl-2.5">
                {siteConfig.footer.tagline}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-white/65">
                AZZMAR is a software development company founded by five co-founders based in Kisumu and Nairobi, Kenya, building custom websites, web applications, and business systems.
              </p>
            </div>

            {/* Email block - hidden when empty */}
            {siteConfig.footer.email ? (
              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-white/50 mb-1">
                  Direct Contact
                </p>
                <a
                  href={`mailto:${siteConfig.footer.email}`}
                  className="text-sm font-bold text-white hover:text-white/80 underline decoration-[#6d001a] underline-offset-4"
                >
                  {siteConfig.footer.email}
                </a>
              </div>
            ) : null}
          </div>

          {/* Navigation Links Column */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6d001a]" />
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
              {siteConfig.footer.quickLinks.map((link) => (
                <li key={link.page}>
                  <AppLink
                    to={link.page}
                    onNavigate={onNavigate}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions & Practice Areas */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6d001a]" />
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
              {siteConfig.footer.servicesList.map((service, idx) => {
                const label = typeof service === "string" ? service : service.label;
                const page = typeof service === "string" ? "solutions" : service.page;
                return (
                  <li key={page + idx}>
                    <AppLink
                      to={page}
                      onNavigate={onNavigate}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {label}
                    </AppLink>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Regional Hubs & Social */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6d001a]" />
              Locations
            </h3>
            <div className="mt-4 space-y-3 text-xs text-white/70">
              <div>
                <p className="font-semibold text-white">Kisumu, Kenya</p>
                <p className="text-[11px] text-white/50">Kisumu County &amp; Western Kenya hub</p>
              </div>
              <div>
                <p className="font-semibold text-white">Nairobi, Kenya</p>
                <p className="text-[11px] text-white/50">Nairobi team hub</p>
              </div>
              <div>
                <p className="font-semibold text-white">Remote</p>
                <p className="text-[11px] text-white/50">Worldwide collaboration</p>
              </div>
            </div>

            {/* Social Links (GitHub only until real accounts exist) */}
            {siteConfig.footer.socialLinks && siteConfig.footer.socialLinks.length > 0 && (
              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/90 mb-2.5">
                  Follow Us
                </p>
                <div className="flex flex-wrap gap-2">
                  {siteConfig.footer.socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-white/20 px-3 py-1 text-[11px] text-white/80 transition hover:bg-[#6d001a] hover:border-[#6d001a] hover:text-white"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-[#050505] px-5 py-6 sm:px-8 lg:px-14">
        <div className="flex w-full flex-col items-center justify-between gap-4 text-xs text-white/50 sm:flex-row">
          <p>{siteConfig.footer.copyright}</p>
          <div className="flex items-center gap-6">
            <AppLink
              to="partners"
              onNavigate={onNavigate}
              className="hover:text-white transition cursor-pointer"
            >
              Partnerships
            </AppLink>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-1.5 rounded-full bg-[#6d001a] px-3.5 py-1 text-white font-semibold hover:bg-[#4d0012] transition cursor-pointer"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
