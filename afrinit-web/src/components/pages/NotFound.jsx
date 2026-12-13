import { AppLink } from "@/components/ui/AppLink";
import { Button } from "@/components/ui/Button";

export const NotFound = ({ onNavigate }) => {
  return (
    <section className="page-view w-full px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-block rounded-full bg-[#6d001a]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
          Error 404
        </span>
        <h1 className="font-display mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight text-black">
          Page not found
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#454545]">
          The page you requested may have moved or does not exist. Explore AZZMAR&apos;s software development services in Kisumu and across Kenya, view our shipped projects, or get in touch with our team.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button variant="primary" size="lg" to="home" onNavigate={onNavigate}>
            Back to Home
          </Button>
          <Button variant="secondary" size="lg" to="solutions" onNavigate={onNavigate}>
            Explore Services
          </Button>
          <Button variant="secondary" size="lg" to="contact" onNavigate={onNavigate}>
            Contact Us
          </Button>
        </div>

        <nav
          aria-label="Helpful links"
          className="mt-12 pt-8 border-t border-black/10 flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-wider text-[#454545]"
        >
          <AppLink to="projects" onNavigate={onNavigate} className="hover:text-[#6d001a]">
            Our Work
          </AppLink>
          <AppLink to="about" onNavigate={onNavigate} className="hover:text-[#6d001a]">
            About AZZMAR
          </AppLink>
          <AppLink to="quote" onNavigate={onNavigate} className="hover:text-[#6d001a]">
            Request a Quote
          </AppLink>
          <AppLink to="faq" onNavigate={onNavigate} className="hover:text-[#6d001a]">
            FAQ
          </AppLink>
        </nav>
      </div>
    </section>
  );
};

export default NotFound;
