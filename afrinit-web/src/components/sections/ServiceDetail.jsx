import { useState, useEffect } from "react";
import { SERVICES_BY_SLUG } from "@/content/services";
import { AppLink } from "@/components/ui/AppLink";
import { Button } from "@/components/ui/Button";

export const ServiceDetail = ({ serviceSlug, onNavigate }) => {
  const service = SERVICES_BY_SLUG[serviceSlug] || SERVICES_BY_SLUG["custom-software-development"];
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    setOpenFaq(0);
  }, [serviceSlug]);

  const relatedServices = (service.relatedSlugs || [])
    .map((slug) => SERVICES_BY_SLUG[slug])
    .filter(Boolean);

  return (
    <div className="page-view w-full overflow-hidden">
      {/* 1. Breadcrumb & Hero */}
      <section className="relative w-full px-5 pt-10 pb-14 sm:px-8 lg:px-14 lg:pt-16 lg:pb-20 border-b border-black/10">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#525252]">
              <li>
                <AppLink to="home" onNavigate={onNavigate} className="hover:text-[#6d001a] transition-colors">
                  Home
                </AppLink>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <AppLink to="solutions" onNavigate={onNavigate} className="hover:text-[#6d001a] transition-colors">
                  Services
                </AppLink>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#6d001a] font-bold" aria-current="page">
                {service.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <div className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
                <span className="h-px w-9 bg-[#6d001a]" />
                Kisumu &amp; Kenya • {service.badge}
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl text-black">
                {service.h1}
              </h1>

              <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#454545]">
                {service.intro}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  to="quote"
                  onNavigate={onNavigate}
                  contentClassName="gap-2.5"
                >
                  Request a Quote
                  <span aria-hidden="true">→</span>
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  to="contact"
                  onNavigate={onNavigate}
                  contentClassName="gap-2.5"
                >
                  Talk to Our Team
                </Button>
              </div>
            </div>

            {service.image?.src && (
              <div className="overflow-hidden rounded-3xl border border-black/10 bg-[#f8f8f8] shadow-xl aspect-[3/2]">
                <img
                  src={service.image.src}
                  alt={service.image.alt}
                  width={service.image.width || 1200}
                  height={service.image.height || 800}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Audience & Problems We Solve */}
      <section className="w-full px-5 py-16 sm:px-8 lg:px-14 lg:py-20 bg-white">
        <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
            <span className="inline-block rounded-full bg-[#6d001a]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6d001a]">
              Who We Serve
            </span>
            <h2 className="font-display mt-4 text-2xl sm:text-3xl font-extrabold text-black">
              Built for organizations in Kisumu, Nairobi &amp; across Kenya
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#454545]">
              {service.audience}
            </p>
            <div className="mt-6 pt-5 border-t border-black/10 flex flex-wrap gap-4 text-xs font-bold">
              <AppLink to="projects" onNavigate={onNavigate} className="text-[#6d001a] hover:underline">
                View shipped projects →
              </AppLink>
              <AppLink to="team" onNavigate={onNavigate} className="text-black hover:text-[#6d001a]">
                Meet our 5 co-founders →
              </AppLink>
            </div>
          </div>

          <div className="rounded-3xl border border-black/10 bg-black p-8 text-white shadow-xl">
            <span className="inline-block rounded-full bg-[#6d001a] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Problems We Solve
            </span>
            <h2 className="font-display mt-4 text-2xl sm:text-3xl font-extrabold text-white">
              Practical challenges AZZMAR helps you overcome
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm text-white/85">
              {service.problemsSolved.map((problem, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-0.5 text-emerald-400 font-bold" aria-hidden="true">✓</span>
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Deliverables */}
      <section className="w-full px-5 py-16 sm:px-8 lg:px-14 lg:py-20 border-t border-black/10 bg-[#fafafa]">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <div className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
              <span className="h-px w-9 bg-[#6d001a]" />
              Scope &amp; Deliverables
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-black">
              What is included in {service.name}
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {service.deliverables.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-black/10 bg-white p-7 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6d001a]/10 text-xs font-bold text-[#6d001a]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display mt-4 text-xl font-bold text-black">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#454545]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Tech stack */}
          {service.technologies?.length > 0 && (
            <div className="mt-12 rounded-2xl border border-black/10 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-black">
                  Technologies &amp; Tooling
                </h3>
                <p className="text-xs text-[#454545] mt-1">
                  Proven tools our co-founders use for reliable production delivery.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {service.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-black/10 bg-[#f5f5f5] px-3 py-1.5 text-xs font-semibold text-black"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Delivery Process */}
      <section className="w-full px-5 py-16 sm:px-8 lg:px-14 lg:py-20 border-t border-black/10 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <div className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
              <span className="h-px w-9 bg-[#6d001a]" />
              How AZZMAR Works
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-black">
              Direct co-founder delivery from scoping to launch
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {service.process.map((step) => (
              <div
                key={step.step}
                className="rounded-3xl border border-black/10 bg-white p-7 shadow-sm"
              >
                <span className="font-display text-2xl font-black text-[#6d001a]">
                  {step.step}
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-black">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#454545]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Service FAQs */}
      {service.faqs?.length > 0 && (
        <section className="w-full px-5 py-16 sm:px-8 lg:px-14 lg:py-20 border-t border-black/10 bg-[#fafafa]">
          <div className="mx-auto max-w-4xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-black text-center mb-10">
              Frequently asked questions about {service.shortTitle}
            </h2>
            <div className="space-y-4">
              {service.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    aria-expanded={openFaq === idx}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <h3 className="font-display text-base sm:text-lg font-bold text-black">
                      {faq.q}
                    </h3>
                    <span className="text-[#6d001a] text-sm font-bold shrink-0">
                      {openFaq === idx ? "−" : "+"}
                    </span>
                  </button>
                  {openFaq === idx && (
                    <p className="mt-4 pt-4 border-t border-black/10 text-sm leading-relaxed text-[#454545]">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Related Services & CTA */}
      <section className="w-full px-5 py-16 sm:px-8 lg:px-14 lg:py-20 border-t border-black/10 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-black">
                Related services from AZZMAR
              </h2>
              <p className="mt-2 text-sm text-[#454545]">
                Explore complementary software development and design services in Kisumu and across Kenya.
              </p>
            </div>
            <AppLink
              to="solutions"
              onNavigate={onNavigate}
              className="text-xs font-bold uppercase tracking-wider text-[#6d001a] hover:underline"
            >
              View all services →
            </AppLink>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {relatedServices.map((rel) => (
              <AppLink
                key={rel.slug}
                to={`services/${rel.slug}`}
                onNavigate={onNavigate}
                className="group rounded-2xl border border-black/10 bg-white p-6 shadow-sm hover:border-[#6d001a]/50 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#6d001a]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6d001a]">
                    {rel.badge}
                  </span>
                  <h3 className="font-display mt-4 text-lg font-bold text-black group-hover:text-[#6d001a] transition-colors">
                    {rel.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#454545] line-clamp-3">
                    {rel.intro}
                  </p>
                </div>
                <span className="mt-5 pt-3 border-t border-black/10 text-xs font-bold text-[#6d001a]">
                  Explore {rel.shortTitle} →
                </span>
              </AppLink>
            ))}
          </div>

          <div className="mt-14 rounded-3xl bg-black p-8 sm:p-12 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Ready to start your {service.shortTitle.toLowerCase()} project?
              </h2>
              <p className="mt-2 text-sm text-white/75">
                Speak directly with AZZMAR&apos;s co-founders in Kisumu, Nairobi, or remotely—or request a structured project quote.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button variant="onDark" size="lg" to="quote" onNavigate={onNavigate}>
                Request a Quote
              </Button>
              <Button
                variant="secondary"
                size="lg"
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

export default ServiceDetail;
