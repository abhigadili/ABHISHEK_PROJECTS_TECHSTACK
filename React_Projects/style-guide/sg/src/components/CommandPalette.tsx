import { ChevronRight, Search, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { SearchItem, getSearchItems } from "../config/search";

interface SearchResult extends SearchItem {
  score: number;
}

const CommandPalette: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const modalRef = useRef<HTMLDivElement>(null);

  // Enhanced search function with content matching
  const search = (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    const searchTerms = query.toLowerCase().split(" ");
    const searchableItems = getSearchItems();

    const scoredResults = searchableItems.map((item) => {
      let score = 0;

      // Title match (highest weight)
      const titleMatch = searchTerms.reduce(
        (s, term) => (item.title.toLowerCase().includes(term) ? s + 3 : s),
        0
      );
      score += titleMatch;

      // Description match
      const descMatch = searchTerms.reduce(
        (s, term) =>
          item.description?.toLowerCase().includes(term) ? s + 2 : s,
        0
      );
      score += descMatch;

      // Content match
      const contentMatch = searchTerms.reduce(
        (s, term) => (item.content?.toLowerCase().includes(term) ? s + 1 : s),
        0
      );
      score += contentMatch;

      // Category match
      const categoryMatch = searchTerms.reduce(
        (s, term) => (item.category.toLowerCase().includes(term) ? s + 1 : s),
        0
      );
      score += categoryMatch;

      // Section title match
      const sectionMatch = searchTerms.reduce(
        (s, term) =>
          item.sectionTitle?.toLowerCase().includes(term) ? s + 1.5 : s,
        0
      );
      score += sectionMatch;

      // Parent page match
      const parentMatch = searchTerms.reduce(
        (s, term) =>
          item.parentPage?.toLowerCase().includes(term) ? s + 1.5 : s,
        0
      );
      score += parentMatch;

      return {
        ...item,
        score,
      };
    });

    const filteredResults = scoredResults
      .filter((item) => item.score > 0)
      .sort((a, b) => {
        // Sort by score first
        if (b.score !== a.score) return b.score - a.score;
        // Then by type (pages first, then sections, then subsections, then components)
        const typeOrder = { page: 0, section: 1, subsection: 2, component: 3 };
        return typeOrder[a.type] - typeOrder[b.type];
      })
      .slice(0, 20); // Increased limit to show more results

    setResults(filteredResults);
    setIsLoading(false);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setQuery("");
    setResults([]);
    setSelectedIndex(0);
    inputRef.current?.focus();
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        const result = results[selectedIndex];
        navigate(result.path);
        onClose();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [results, selectedIndex, navigate, onClose]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Update results when query changes
  useEffect(() => {
    search(query);
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[20vh]">
      <div
        ref={modalRef}
        className="w-full max-w-2xl bg-[--md-sys-color-surface] rounded-[4px] shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-[--md-sys-color-outline-variant]">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documentation, components, patterns, and more..."
              className="flex-1 bg-transparent border-none outline-none text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant]"
              autoFocus
            />
            {query && (
              <button
                onClick={handleClearSearch}
                className="p-1 hover:bg-[--md-sys-color-surface-container-high] rounded-full transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              </button>
            )}
            <kbd className="px-2 py-1 text-xs rounded bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] border border-[--md-sys-color-outline-variant]">
              ESC
            </kbd>
          </div>
        </div>
        <div className="p-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[--md-sys-color-primary]" />
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1 max-h-[400px] overflow-y-auto">
              {results.map((result, index) => (
                <button
                  key={result.id}
                  onClick={() => {
                    navigate(result.path);
                    onClose();
                  }}
                  className={`w-full p-4 text-left hover:bg-[--md-sys-color-surface-container-high] transition-colors ${
                    index === selectedIndex
                      ? "bg-[--md-sys-color-surface-container-high]"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {result.icon && (
                      <div className="flex items-center justify-center w-8 h-8 rounded-[4px] bg-[--md-sys-color-surface-container]">
                        <result.icon className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{result.title}</span>
                        {result.type === "subsection" && (
                          <span className="text-xs px-2 py-1 rounded-full bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface-variant]">
                            subsection
                          </span>
                        )}
                        {result.type === "section" && (
                          <span className="text-xs px-2 py-1 rounded-full bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface-variant]">
                            section
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                        {result.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {result.sectionTitle &&
                          result.type === "subsection" && (
                            <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                              in {result.sectionTitle}
                            </span>
                          )}
                        {result.parentPage && result.type !== "page" && (
                          <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                            • {result.parentPage}
                          </span>
                        )}
                        {result.category && (
                          <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                            • {result.category}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  </div>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="text-center py-8 text-[--md-sys-color-on-surface-variant]">
              No results found for &quot;{query}&quot;
            </div>
          ) : (
            <div className="text-center py-8 text-[--md-sys-color-on-surface-variant]">
              Start typing to search documentation, components, patterns, and
              more...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
