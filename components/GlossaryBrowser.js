"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  filterGlossaryView,
  glossaryDisplayTitle,
  glossaryImageAlt,
  glossaryImageSize
} from "@/lib/glossary/rules";
import {
  glossaryDefinitionClass,
  glossaryFocusClass,
  glossaryLetterJumpLabel,
  glossaryLinkClass,
  glossaryScrollClass,
  glossarySearchClearLabel,
  glossarySearchEmptyLabel,
  glossarySearchLabel,
  glossarySearchPlaceholder
} from "@/lib/glossary/ui";

export default function GlossaryBrowser({ entries, letters }) {
  const [query, setQuery] = useState("");
  const view = filterGlossaryView(entries, letters, query);
  const showClear = query.length > 0;

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-4 bg-white px-4 py-3 dark:bg-black sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="relative">
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={glossarySearchPlaceholder}
            aria-label={glossarySearchLabel}
            autoComplete="off"
            className={`block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-12 text-base text-custom-grey placeholder:text-gray-600 dark:border-gray-600 dark:bg-black dark:text-white dark:placeholder:text-gray-300 ${glossaryFocusClass} [&::-webkit-search-cancel-button]:hidden`}
          />
          {showClear ? (
            <button
              type="button"
              aria-label={glossarySearchClearLabel}
              onClick={() => setQuery("")}
              className={`absolute inset-y-0 right-2 my-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-custom-grey dark:text-white ${glossaryFocusClass}`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                ×
              </span>
            </button>
          ) : null}
        </div>
        {view.letters.length > 0 ? (
          <nav aria-label={glossaryLetterJumpLabel} className="mt-3">
            <ul className="flex list-none flex-wrap gap-2 p-0">
              {view.letters.map((letter) => (
                <li key={letter}>
                  <a
                    href={`#lettre-${letter.toLowerCase()}`}
                    aria-label={letter}
                    className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-gray-300 px-2 py-1 text-sm font-medium text-custom-grey dark:text-white ${glossaryFocusClass}`}
                  >
                    {letter}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
      {view.empty ? (
        <p className={`mt-8 ${glossaryDefinitionClass}`} role="status">
          {glossarySearchEmptyLabel}
        </p>
      ) : (
        <div className="mt-8 space-y-10">
          {view.groups.map((group) => (
            <section
              key={group.letter}
              id={`lettre-${group.letter.toLowerCase()}`}
              className={glossaryScrollClass}
            >
              <h2 className="text-2xl font-semibold text-custom-blue dark:text-white">{group.letter}</h2>
              <GlossaryEntries entries={group.entries} />
            </section>
          ))}
          {view.rest.length > 0 ? (
            <section id="lettre-autres" className={glossaryScrollClass}>
              <h2 className="text-2xl font-semibold text-custom-blue dark:text-white">Autres</h2>
              <GlossaryEntries entries={view.rest} />
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

function GlossaryEntries({ entries }) {
  return (
    <ul className="mt-4 list-none space-y-8 p-0">
      {entries.map((entry) => (
        <li key={entry.id} id={entry.id} className={glossaryScrollClass}>
          <GlossaryCard entry={entry} />
        </li>
      ))}
    </ul>
  );
}

function GlossaryCard({ entry }) {
  const title = glossaryDisplayTitle(entry);
  const redirect = entry.kind === "redirect";
  const size = glossaryImageSize(entry);
  const fallback = Boolean(entry.photoFallback);

  return (
    <article>
      <h3 className="text-xl font-semibold text-custom-grey dark:text-white">{title}</h3>
      {redirect ? (
        <p className={`mt-2 ${glossaryDefinitionClass}`}>
          La définition se lit sous{" "}
          <a
            href={`#${entry.redirectToId}`}
            className={`${glossaryLinkClass} ${glossaryFocusClass}`}
          >
            {entry.redirectToTerm}
          </a>
          .
        </p>
      ) : (
        <p className={`mt-2 ${glossaryDefinitionClass}`}>{entry.definition}</p>
      )}
      {!redirect && entry.linkHref ? (
        <p className="mt-3">
          <Link href={entry.linkHref} className={`${glossaryLinkClass} ${glossaryFocusClass}`}>
            {entry.linkLabel}
          </Link>
        </p>
      ) : null}
      {!redirect && entry.photoUrl ? (
        <Image
          src={entry.photoUrl}
          alt={glossaryImageAlt(entry)}
          width={size}
          height={size}
          className={`mt-4 rounded-md bg-custom-clear-blue ${
            fallback ? "h-16 w-16 object-contain p-1" : "h-48 w-48 object-cover"
          }`}
        />
      ) : null}
    </article>
  );
}
