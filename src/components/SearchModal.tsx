"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { getSearchableItems } from "@/data/subjects";
import type { SearchableItem } from "@/types";
import { stripMarkdownInline } from "./FormattedText";
import { FiSearch, FiFolder } from "react-icons/fi";

interface SearchModalProps {
  onClose: () => void;
}

export default function SearchModal({ onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [coreItems, setCoreItems] = useState<SearchableItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/core-cs-search.json")
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
      fetch("/dsa-search.json")
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
    ]).then(([csData, dsaData]) => {
      if (!active) return;
      const merged: SearchableItem[] = [];
      if (Array.isArray(dsaData)) merged.push(...dsaData);
      if (Array.isArray(csData)) merged.push(...csData);
      setCoreItems(merged);
    });
    return () => {
      active = false;
    };
  }, []);

  const fuse = useMemo(() => {
    const items = [...getSearchableItems(), ...coreItems];
    return new Fuse(items, {
      keys: [
        { name: "questionText", weight: 3 },
        { name: "subTopicTitle", weight: 2 },
        { name: "categoryTitle", weight: 1 },
        { name: "subjectTitle", weight: 1 },
      ],
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2,
    });
  }, [coreItems]);

  const results = useMemo(() => {
    if (query.length >= 2) {
      return fuse.search(query, { limit: 15 }).map((r) => r.item);
    }
    return [];
  }, [query, fuse]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const navigateToResult = (item: SearchableItem) => {
    if (item.href) {
      router.push(item.href);
    } else if (item.questionId) {
      router.push(`/subjects/${item.subjectSlug}/${item.subTopicId}/${item.questionId}`);
    } else {
      router.push(`/subjects/${item.subjectSlug}`);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      navigateToResult(results[selectedIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrapper">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search questions, topics, and subjects..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd
            style={{
              padding: "2px 8px",
              borderRadius: "4px",
              border: "1px solid var(--border-primary)",
              fontSize: "0.7rem",
              color: "var(--text-tertiary)",
              cursor: "pointer",
            }}
            onClick={onClose}
          >
            ESC
          </kbd>
        </div>

        <div className="search-results">
          {query.length >= 2 && results.length === 0 && (
            <div className="search-empty">
              <p style={{ marginBottom: "8px", display: "flex", justifyContent: "center" }}><FiSearch size={24} /></p>
              <p>No results found for &quot;{query}&quot;</p>
            </div>
          )}

          {results.map((item, idx) => (
            <div
              key={`${item.subTopicId}-${item.questionId || "st"}-${idx}`}
              className="search-result-item"
              style={{
                background:
                  idx === selectedIndex ? "var(--bg-tertiary)" : "transparent",
              }}
              onClick={() => navigateToResult(item)}
              onMouseEnter={() => setSelectedIndex(idx)}
            >
              <span className="search-result-title">
                {item.type === "core-cs-concept" ? (
                  <>
                    <span style={{ color: "#10b981", marginRight: "6px", fontWeight: 700 }}>
                      CS
                    </span>
                    {stripMarkdownInline(item.questionText || "")}
                  </>
                ) : item.subjectSlug === "dsa" && item.type === "question" ? (
                  <>
                    <span style={{ color: "#06b6d4", marginRight: "6px", fontWeight: 700 }}>
                      DSA
                    </span>
                    {stripMarkdownInline(item.questionText || "")}
                  </>
                ) : item.type === "question" ? (
                  <>
                    <span style={{ color: "var(--accent-primary)", marginRight: "6px" }}>
                      Q
                    </span>
                    {stripMarkdownInline(item.questionText || "")}
                  </>
                ) : (
                  <>
                    <FiFolder size={13} style={{ marginRight: "6px", verticalAlign: "-2px" }} />
                    {item.subTopicTitle}
                  </>
                )}
              </span>
              <span className="search-result-path">
                {item.subjectTitle} → {item.categoryTitle} → {item.subTopicTitle}
                {item.difficulty && (
                  <span
                    style={{
                      marginLeft: "8px",
                      color:
                        item.difficulty === "Easy" ||
                        item.difficulty === "Beginner" ||
                        item.difficulty === "Basic"
                          ? "var(--success)"
                          : item.difficulty === "Medium" ||
                            item.difficulty === "Intermediate" ||
                            item.difficulty === "Core"
                          ? "var(--warning)"
                          : "var(--error)",
                    }}
                  >
                    • {item.difficulty}
                  </span>
                )}
              </span>
            </div>
          ))}

          {query.length < 2 && (
            <div className="search-empty">
              <p style={{ marginBottom: "8px", display: "flex", justifyContent: "center" }}><FiSearch size={24} /></p>
              <p>Type at least 2 characters to search</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
