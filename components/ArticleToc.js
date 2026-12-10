"use client";

import { useEffect, useMemo, useState } from "react";
import { cx } from "@/utils/all";

export default function ArticleToc({ sections, className }) {
  const items = useMemo(
    () => (sections || []).filter((section) => section?.title && section?.anchor),
    [sections]
  );
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    if (items.length < 2 || typeof window === "undefined") {
      return undefined;
    }

    const elements = items
      .map((item) => document.getElementById(item.anchor))
      .filter(Boolean);

    if (!elements.length) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-15% 0px -65% 0px",
        threshold: [0, 0.25, 0.6, 1]
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) {
    return null;
  }

  return (
    <nav
      aria-label="Sommaire de la fiche"
      className={cx(
        "font-sans rounded-xl border border-custom-clear-blue bg-custom-clear-blue/40 p-5 dark:border-gray-700 dark:bg-gray-900",
        "lg:rounded-none lg:border-0 lg:border-l lg:border-custom-clear-blue lg:bg-transparent lg:p-0 lg:pl-4 dark:lg:bg-transparent",
        className
      )}
    >
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-custom-blue dark:text-custom-clear-blue">
        Dans cette fiche
      </p>
      <ol className="m-0 list-none space-y-2 p-0 text-sm text-custom-grey dark:text-gray-300 lg:space-y-2.5">
        {items.map((section) => {
          const isActive = activeId === section.anchor;
          return (
            <li key={section.anchor}>
              <a
                href={`#${section.anchor}`}
                aria-current={isActive ? "location" : undefined}
                className={cx(
                  "block border-l-2 py-0.5 pl-3 underline-offset-2 hover:underline motion-safe:transition-colors",
                  isActive
                    ? "border-custom-blue font-semibold text-custom-blue dark:text-custom-clear-blue"
                    : "border-transparent font-medium text-custom-grey hover:text-custom-blue dark:text-gray-300 dark:hover:text-custom-clear-blue"
                )}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
