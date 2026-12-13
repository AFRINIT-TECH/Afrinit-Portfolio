import { useState, useMemo } from "react";
import { siteConfig } from "@/content/site";
import { Button } from "@/components/ui/Button";

export const Faq = ({ onNavigate }) => {
  const [openIndex, setOpenIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "About AZZMAR", "Services & IP", "Collaboration"];

  // Filter questions based on search and category
  const filteredQuestions = useMemo(() => {
    return siteConfig.faq.questions.filter((item, idx) => {
      const matchesSearch =
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (selectedCategory === "All") return true;
      if (selectedCategory === "About AZZMAR") return idx < 3;
      if (selectedCategory === "Services & IP") return idx === 1 || idx === 3;
      return idx >= 4;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="page-view w-full overflow-hidden">
      {/* 1. FAQ Hero */}
      <section className="relative min-h-[45vh] w-full px-5 pt-16 pb-12 sm:px-8 lg:px-14 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#6d001a]">
            <span className="h-px w-9 bg-[#6d001a]" />
            Knowledge Base • Kisumu &amp; Kenya
            <span className="h-px w-9 bg-[#6d001a]" />
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl text-black">
            {siteConfig.faq.title}
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg leading-relaxed text-[#454545]">
            {siteConfig.faq.description}
          </p>

          {/* Search Bar */}
          <div className="mt-10 max-w-xl mx-auto relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword (e.g., code ownership, services, Kisumu)..."
              aria-label="Search frequently asked questions"
              className="w-full rounded-full border border-black/20 bg-white px-6 py-4 pl-12 text-base sm:text-sm text-black placeholder:text-black/60 shadow-sm transition-all focus:border-[#6d001a] focus:outline-none focus:ring-2 focus:ring-[#6d001a]/20"
            />
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#6d001a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#454545] hover:text-black cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-black text-white shadow-xs scale-105"
                    : "border border-black/15 bg-white text-[#454545] hover:bg-black/[0.05]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FAQ Accordion Grid */}
      <section className="relative w-full px-5 py-8 pb-20 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-4xl space-y-4">
          {filteredQuestions.map((item, index) => (
            <div
              key={index}
              className="card-nerd rounded-3xl border border-black/10 bg-white shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-5 sm:p-8 text-left cursor-pointer"
                aria-expanded={openIndex === index}
              >
                <h2 className="font-display text-base sm:text-xl font-bold text-black pr-4 sm:pr-6">
                  {item.question}
                </h2>
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#6d001a]/10 text-[#6d001a]">
                  <svg
                    className={`h-4 w-4 transition-transform duration-300 ${
                      openIndex === index ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </button>
              <div
                className={`faq-answer grid transition-all duration-300 ${
                  openIndex === index ? "is-open grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 sm:px-8 pb-6 sm:pb-8 text-sm leading-relaxed text-[#454545] border-t border-black/10 pt-4">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredQuestions.length === 0 && (
            <div className="py-16 text-center text-[#454545]">
              <p className="text-base font-semibold">No questions found matching &ldquo;{searchQuery}&rdquo;</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="mt-3 text-xs font-bold text-[#6d001a] hover:underline cursor-pointer"
              >
                Reset search filters
              </button>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="mt-12 rounded-3xl border border-black/10 bg-[#fafafa] p-8 text-center">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-black">
              Still have questions about a website or software project?
            </h2>
            <p className="mt-2 text-sm text-[#454545]">
              Speak directly with our co-founders in Kisumu or Nairobi, or request a tailored quote.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="primary" size="md" to="contact" onNavigate={onNavigate}>
                Contact Us →
              </Button>
              <Button variant="secondary" size="md" to="quote" onNavigate={onNavigate}>
                Request a Quote
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Faq;
