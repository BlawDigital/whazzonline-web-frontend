import { useId, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "./data/faqData";
import type { ActiveCategory, FaqItem } from "./types/faqTypes";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../onboarding/components/layout/AppFooter";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";

interface FaqRowProps {
  item: FaqItem;
  isOpen: boolean;
  onToggle: (id: string) => void;
}

// Toggle Icon
function ToggleIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 motion-reduce:transition-none ${
        isOpen
          ? "rotate-180 border-[#27AE60] bg-[#27AE60]"
          : "rotate-0 border-slate-300 bg-white group-hover:border-[#27AE60]"
      }`}
    >
      {/* Horizontal bar */}
      <span
        className={`absolute h-0.5 w-3.5 rounded-full transition-colors duration-300 ${
          isOpen ? "bg-white" : "bg-[#27AE60]"
        }`}
      />

      {/* Vertical bar */}
      <span
        className={`absolute h-3.5 w-0.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
          isOpen
            ? "rotate-90 bg-white opacity-0"
            : "rotate-0 bg-[#27AE60] opacity-100"
        }`}
      />
    </span>
  );
}

// Search Bar
function SearchBar({
  searchQuery,
  onSearchChange,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const uid = useId();
  const inputId = `${uid}-search`;

  const handleClose = () => {
    setIsOpen(false);
    onSearchChange("");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };

  return (
    <div className="flex items-center justify-center">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open search"
          aria-expanded={isOpen}
          className="flex items-center justify-center rounded-full p-2 text-[#1E8449] transition-colors duration-300 hover:bg-[#EDF8F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60]"
        >
          <Search size={22} />
        </button>
      ) : (
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex w-full max-w-[320px] items-center gap-3 rounded-full border-[3px] border-[#27AE60] bg-white px-4 py-2 shadow-md transition-all duration-300 ease-out"
        >
          <Search
            size={20}
            className="shrink-0 text-[#27AE60]"
          />

          <input
            id={inputId}
            type="search"
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoFocus
            aria-label="Search frequently asked questions"
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="flex shrink-0 items-center justify-center text-slate-400 transition-colors duration-300 hover:text-red-500 focus-visible:outline-none"
          >
            <X size={20} />
          </button>
        </form>
      )}
    </div>
  );
}

// FAQ Row
function FaqRow({ item, isOpen, onToggle }: FaqRowProps) {
  const uid = useId();
  const buttonId = `${uid}-button`;
  const panelId = `${uid}-panel`;

  return (
    <li
      className={`rounded-2xl border transition-colors duration-300 ${
        isOpen
          ? "border-[#27AE60]/20 bg-[#EDF8F1]"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(item.id)}
          className="group flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] focus-visible:ring-offset-2 sm:px-6"
        >
          <span className="text-base font-semibold leading-snug text-[#1E8449] sm:text-lg">
            {item.question}
          </span>

          <ToggleIcon isOpen={isOpen} />
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          isOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-prose px-5 pb-6 text-[15px] leading-relaxed text-slate-600 sm:px-6">
            {item.answer}
          </p>
        </div>
      </div>
    </li>
  );
}

// Main FAQ Page
export default function Faq() {
  const [activeCategory, setActiveCategory] =
    useState<ActiveCategory>("All");

  const [openId, setOpenId] = useState<string | null>(
    FAQ_ITEMS[0]?.id ?? null
  );

  const [searchQuery, setSearchQuery] = useState("");

  // Filter FAQs by category and search query
  const visibleItems = useMemo<FaqItem[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === "All" ||
        item.category === activeCategory;

      const matchesSearch =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Toggle FAQ accordion
  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  // Change category
  const handleCategory = (category: ActiveCategory) => {
    setActiveCategory(category);
    setOpenId(null);
  };

  // Update search
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setOpenId(null);
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery("");
    setOpenId(null);
  };

  return (
    <>
      <AppHeader />

      <main>
        <section
          aria-labelledby="faq-heading"
          className="bg-white px-5 py-16 font-['Poppins',sans-serif] sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-3xl">

          {/* Centered headings */}
          <div className="text-center">
            <p className="text-sm font-semibold tracking-wide text-[#1E8449]">
              FAQs
            </p>

            <h1
              id="faq-heading"
              className="mt-3 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl"
            >
              Frequently asked questions
            </h1>

            <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-slate-600">
              Quick answers about ordering, delivery, payments and returns on
              Whazzonline.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-6 mt-8 flex justify-end">
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
            />
          </div>

          {/* Centered Category Filters */}
          <div
            role="group"
            aria-label="Filter questions by topic"
            className="mb-8 flex flex-wrap justify-center gap-2"
          >
            {FAQ_CATEGORIES.map((category) => {
              const selected = category === activeCategory;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleCategory(category)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] focus-visible:ring-offset-2 ${
                    selected
                      ? "border-[#27AE60] bg-[#27AE60] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#1E8449]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Accordion / Search Results */}
          {visibleItems.length > 0 ? (
            <ul className="space-y-3">
              {visibleItems.map((item) => (
                <FaqRow
                  key={item.id}
                  item={item}
                  isOpen={openId === item.id}
                  onToggle={handleToggle}
                />
              ))}
            </ul>
          ) : (
            /* Empty Search Results */
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <Search
                size={32}
                className="mx-auto mb-4 text-slate-400"
              />

              <h3 className="text-lg font-semibold text-slate-800">
                No results found
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                We couldn't find any questions matching
                {searchQuery.trim()
                  ? ` "${searchQuery.trim()}".`
                  : " your selected category."}
                Try another keyword or category.
              </p>

              <button
                type="button"
                onClick={handleClearSearch}
                className="mt-5 rounded-full bg-[#27AE60] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#1E8449] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] focus-visible:ring-offset-2"
              >
                Clear search
              </button>
            </div>
          )}

          {/* Support Card */}
          <div className="mx-auto mt-12 max-w-md rounded-2xl bg-[#27AE60] p-6 text-center text-white">
            <p className="text-lg font-semibold">
              Can't find your answer?
            </p>

            <p className="mt-2 text-sm leading-relaxed text-white/75">
              For an order-specific question, open Support Center. The Contact
              page shows the current public support channels when configured.
            </p>

            <Link
              to="/contact"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#1E8449] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#27AE60]"
            >
              Contact support
            </Link>
          </div>
          </div>
        </section>
      </main>

      <AppFooter />
    </>
  );
}
