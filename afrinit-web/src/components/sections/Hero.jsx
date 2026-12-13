import { Component, Suspense, lazy, useEffect, useState } from "react";
import { siteConfig } from "@/content/site";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { Button } from "@/components/ui/Button";
import { AppLink } from "@/components/ui/AppLink";

const LazyParticleSwarm = lazy(() =>
  import("@/components/ui/ParticleSwarm").then((mod) => ({
    default: mod.ParticleSwarm,
  }))
);

class ParticleSwarmBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("ParticleSwarm could not initialize; continuing without it.", error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const serviceIconMap = {
  code: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  mobile: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  ),
  social: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
    </svg>
  ),
  design: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-1.657 1.657a2 2 0 01-2.828 0l-2.829-2.828a2 2 0 010-2.828z" />
    </svg>
  ),
  palette: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a10 10 0 00-9.95 11.05A7 7 0 009 20h1a2 2 0 002-2v-1a2 2 0 012-2h2.5a5.5 5.5 0 005.5-5.5A9.5 9.5 0 0012 2z" />
      <circle cx="7.5" cy="9.5" r="1.2" fill="currentColor" />
      <circle cx="12" cy="6.5" r="1.2" fill="currentColor" />
      <circle cx="16.5" cy="9.5" r="1.2" fill="currentColor" />
    </svg>
  ),
  marketing: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  cloud: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
  ),
  shield: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  support: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <circle cx="12" cy="12" r="3" strokeWidth="1.8" />
    </svg>
  ),
  chart: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
};

export const Hero = ({ onNavigate }) => {
  const [mountParticles, setMountParticles] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setMountParticles(true), {
        timeout: 1200,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(() => setMountParticles(true), 250);
    return () => clearTimeout(timer);
  }, []);

  const archiveEntries = siteConfig.archives?.items?.slice(0, 3) || [];
  const partnerLogos = siteConfig.partnerLogos || [];
  const services = siteConfig.services || [];
  const localSeo = siteConfig.localSeo;

  return (
    <div className="page-view w-full overflow-hidden">
      {/* 1. Flagship Hero Section (No opacity-0 entrance delay for fast LCP) */}
      <section className="relative isolate grid min-h-[calc(100vh-78px)] w-full items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-14 lg:py-20">
        {mountParticles && (
          <ParticleSwarmBoundary>
            <Suspense fallback={null}>
              <LazyParticleSwarm />
            </Suspense>
          </ParticleSwarmBoundary>
        )}

        {/* Left Column */}
        <div className="relative z-10 max-w-3xl">
          <div className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
            <span className="h-px w-9 bg-[#6d001a]" />
            {siteConfig.hero.eyebrow}
          </div>

          <h1 className="font-display text-[clamp(2.1rem,5.5vw,4.9rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-black break-words">
            {siteConfig.hero.titleLine1}
            <span className="mt-2 block text-[#6d001a]">
              {siteConfig.hero.titleLine2}
            </span>
          </h1>

          <p className="mt-6 sm:mt-8 max-w-2xl text-base leading-relaxed text-[#454545] sm:text-lg">
            {siteConfig.hero.paragraph}
          </p>

          {/* Key Facts Row */}
          <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-6 border-y border-black/15 py-5 sm:py-6">
            {siteConfig.hero.stats.map((stat, idx) => (
              <div key={idx} className="min-w-0">
                <p className="font-display text-xl sm:text-3xl font-extrabold text-black">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs font-semibold text-[#6d001a] leading-snug break-words">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              contentClassName="gap-3"
              to={siteConfig.hero.primaryCta.page || "quote"}
              onNavigate={onNavigate}
            >
              {siteConfig.hero.primaryCta.label}
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
              contentClassName="gap-3"
              to={siteConfig.hero.secondaryCta.page || "solutions"}
              onNavigate={onNavigate}
            >
              {siteConfig.hero.secondaryCta.label}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </span>
            </Button>
          </div>
        </div>

        {/* Right Column: Hero Visual Image (4:5 aspect ratio) */}
        <div className="relative z-10 w-full flex justify-end">
          <div className="relative w-full aspect-[4/5] max-w-[700px] xl:max-w-[780px] overflow-hidden rounded-3xl bg-black/[0.06] shadow-2xl border border-black/10">
            {siteConfig.hero.image.src ? (
              <img
                src={siteConfig.hero.image.src}
                alt={siteConfig.hero.image.alt}
                width={800}
                height={1000}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                loading="eager"
              />
            ) : (
              <ImagePlaceholder
                label="Team or Workspace Photo"
                hint="4:5, add at public/hero/team.jpg"
                aspect="aspect-[4/5]"
                className="h-full w-full rounded-none border-0"
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. Core Pillars */}
      <section className="relative w-full border-t border-black/10 bg-white px-5 py-24 sm:px-8 lg:px-14">
        <div className="w-full">
          <div className="viewport-animation mb-14">
            <div className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
              <span className="h-px w-9 bg-[#6d001a]" />
              Core Competencies
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-black sm:text-5xl">
              Software development services tailored to your operations
            </h2>
            <p className="mt-4 max-w-2xl text-base text-[#454545]">
              Every organization in Kisumu and across Kenya has unique workflows and constraints. We build dependable websites, web applications, and custom software around your business.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {siteConfig.corePillars.map((pillar, idx) => (
              <div
                key={idx}
                className={`viewport-animation delay-${(idx + 1) * 100} card-nerd group relative rounded-2xl border border-black/10 bg-white p-8 shadow-sm flex flex-col justify-between`}
              >
                <div>
                  <span className="inline-block rounded-full bg-[#6d001a]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#6d001a]">
                    {pillar.badge}
                  </span>
                  <h3 className="font-display mt-5 text-2xl font-bold text-black group-hover:text-[#6d001a] transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs font-semibold italic text-[#6d001a]">
                    {pillar.subheading}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#454545]">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-black/10">
                  <AppLink
                    to={pillar.page}
                    navParams={pillar.navParams}
                    onNavigate={onNavigate}
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6d001a] transition-colors group-hover:text-black cursor-pointer"
                  >
                    {pillar.cta || "Learn more"}
                    <svg className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </AppLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Partner Logos Marquee */}
      {partnerLogos.length > 0 && (
        <section className="relative w-full border-y border-black/10 bg-white py-14 overflow-hidden">
          <div className="w-full px-5 sm:px-8 lg:px-14 mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#6d001a]">
              Sectors &amp; organizations we build solutions for
            </p>
          </div>
          <div className="infinite-slider">
            <div className="infinite-wrapper">
              {[...partnerLogos, ...partnerLogos].map((partner, pIdx) => (
                <div key={pIdx} className="infinite-item px-4">
                  <div className="flex items-center gap-3.5 rounded-2xl border border-black/10 bg-white px-6 py-4 shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-[#6d001a]" />
                    <p className="font-display text-sm font-bold text-black whitespace-nowrap">
                      {partner.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Local SEO: Kisumu & Kenya Focus */}
      {localSeo && (
        <section className="relative w-full border-b border-black/10 bg-[#fafafa] px-5 py-20 sm:px-8 lg:px-14">
          <div className="w-full">
            <div className="viewport-animation mb-12 max-w-3xl">
              <div className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
                <span className="h-px w-9 bg-[#6d001a]" />
                {localSeo.eyebrow}
              </div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
                {localSeo.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#454545]">
                {localSeo.description}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {localSeo.highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="viewport-animation rounded-2xl border border-black/10 bg-white p-7 shadow-sm"
                >
                  <h3 className="font-display text-lg font-bold text-black">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#454545]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4 text-xs font-bold">
              <AppLink
                to="services/website-design-development"
                onNavigate={onNavigate}
                className="rounded-full border border-black/15 bg-white px-4 py-2 text-black hover:border-[#6d001a] hover:text-[#6d001a] transition-colors"
              >
                Website Design in Kisumu →
              </AppLink>
              <AppLink
                to="services/custom-software-development"
                onNavigate={onNavigate}
                className="rounded-full border border-black/15 bg-white px-4 py-2 text-black hover:border-[#6d001a] hover:text-[#6d001a] transition-colors"
              >
                Custom Software Kenya →
              </AppLink>
              <AppLink
                to="services/it-consulting-support"
                onNavigate={onNavigate}
                className="rounded-full border border-black/15 bg-white px-4 py-2 text-black hover:border-[#6d001a] hover:text-[#6d001a] transition-colors"
              >
                IT Consulting Kisumu →
              </AppLink>
              <AppLink
                to="contact"
                onNavigate={onNavigate}
                className="text-[#6d001a] hover:underline ml-auto"
              >
                Talk to our team →
              </AppLink>
            </div>
          </div>
        </section>
      )}

      {/* 5. "Team Highlights" Strip */}
      <section className="relative w-full bg-white px-5 py-20 sm:px-8 lg:px-14">
        <div className="w-full">
          <div className="viewport-animation mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
                <span className="h-px w-9 bg-[#6d001a]" />
                Key Highlights
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-black">
                Milestones &amp; track record
              </h2>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {archiveEntries.map((entry, idx) => {
              const cardRoute =
                idx === 0
                  ? { page: "projects", action: "View shipped products" }
                  : idx === 1
                  ? { page: "about", action: "About our dual hubs" }
                  : { page: "team", action: "Meet our co-founders" };

              return (
                <AppLink
                  key={idx}
                  to={cardRoute.page}
                  onNavigate={onNavigate}
                  className="card-nerd group rounded-2xl border border-black/10 bg-white p-6 shadow-sm hover:shadow-md cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {entry.type}
                      </span>
                      {entry.date && (
                        <span className="text-xs text-[#6d001a] font-medium">{entry.date}</span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-black group-hover:text-[#6d001a] transition-colors">
                      {entry.title}
                    </h3>
                    {entry.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#454545] line-clamp-3">
                        {entry.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-black/10 flex items-center justify-between text-xs font-semibold text-[#6d001a]">
                    <span>{cardRoute.action}</span>
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </div>
                </AppLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. "How We Work" Philosophical Statement Block */}
      <section className="relative w-full px-5 py-16 sm:px-8 lg:px-14 overflow-hidden">
        <div className="viewport-animation w-full rounded-3xl bg-black p-10 sm:p-16 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[#6d001a]/15 blur-2xl" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-block rounded-full bg-[#6d001a]/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white/90">
              {siteConfig.howWeWorkStatement.heading}
            </span>
            <blockquote className="font-display mt-6 text-2xl sm:text-3xl font-medium leading-snug text-white">
              &ldquo;{siteConfig.howWeWorkStatement.quote}&rdquo;
            </blockquote>

            <div className="mt-10">
              <Button
                variant="onDark"
                size="lg"
                contentClassName="gap-3"
                to="about"
                onNavigate={onNavigate}
              >
                {siteConfig.howWeWorkStatement.cta}
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. What We Build & Deliver */}
      <section className="relative w-full border-t border-black/10 bg-white px-5 py-24 sm:px-8 lg:px-14">
        <div className="w-full">
          <div className="viewport-animation mb-14 text-center">
            <div className="mb-3 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
              <span className="h-px w-9 bg-[#6d001a]" />
              Services &amp; Capabilities
              <span className="h-px w-9 bg-[#6d001a]" />
            </div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
              What We Build &amp; Deliver
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#454545]">
              Website design, custom software development, web and mobile apps, SaaS platforms, and IT support built to help Kenyan businesses scale.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {services.map((service, idx) => (
              <AppLink
                key={service.id || idx}
                to={service.route || "solutions"}
                navParams={{ service: service.title }}
                onNavigate={onNavigate}
                className={`viewport-animation delay-${((idx % 5) + 1) * 100} card-nerd group flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-6 shadow-sm hover:border-[#6d001a]/40 hover:shadow-xl cursor-pointer transition-all duration-300`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6d001a]/10 text-[#6d001a] transition-all duration-300 group-hover:bg-[#6d001a] group-hover:text-white group-hover:scale-105">
                      {serviceIconMap[service.icon] || serviceIconMap.code}
                    </div>
                    <span className="font-mono text-xs font-bold text-black/40 group-hover:text-[#6d001a] transition-colors">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-lg font-bold text-black transition-colors group-hover:text-[#6d001a]">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#454545] line-clamp-3">
                    {service.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-black/5">
                    {service.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-black/75 transition-colors group-hover:bg-black group-hover:text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-black/10 flex items-center justify-between text-xs font-semibold text-[#6d001a]">
                  <span className="group-hover:underline">Explore service</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                </div>
              </AppLink>
            ))}
          </div>

          {/* Quick Consultation Callout */}
          <div className="viewport-animation delay-200 mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-3xl border border-black/10 bg-[#fbfbfb] p-8 sm:p-10 shadow-sm">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-[#6d001a]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6d001a]">
                Start a Project
              </span>
              <h3 className="font-display mt-2 text-xl sm:text-2xl font-extrabold text-black">
                Have a software or website project in mind?
              </h3>
              <p className="mt-2 text-sm text-[#454545] leading-relaxed">
                Whether you need a business website in Kisumu, a custom management system, a SaaS platform, or ongoing IT support in Kenya, our co-founders are ready to help.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button
                variant="primary"
                size="md"
                className="px-7 py-3.5 text-xs font-bold uppercase tracking-wider"
                contentClassName="gap-3"
                to="quote"
                onNavigate={onNavigate}
              >
                Request a Quote
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Button>
              <Button
                variant="secondary"
                size="md"
                className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider"
                to="contact"
                onNavigate={onNavigate}
              >
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
