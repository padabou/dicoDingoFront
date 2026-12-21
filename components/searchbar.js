"use client";

import React from "react";
import ContainerHeader from "@/components/containerHeader";
import { useRouter } from "next/navigation";
import { glossaryFocusClass } from "@/lib/glossary/ui";
import {
  SUGGESTION_DEBOUNCE_MS,
  SUGGESTION_EMPTY_LABEL,
  SUGGESTION_MORE_LABEL,
  fullSearchHref,
  isLatestSuggestionResponse,
  nextSuggestionIndex,
  readSuggestionsPayload,
  shouldRequestSuggestions,
  suggestionEnterHref,
  suggestionOptionCount,
  suggestionsRequestUrl
} from "@/lib/search/suggestions";

const LISTBOX_ID = "default-search-listbox";
const COMPACT_QUERY = "(max-width: 639px)";
const PLACEHOLDER = "Rechercher une race, une discipline, du matériel…";
const PLACEHOLDER_COMPACT = "Chercher…";

function optionId(index) {
  return `default-search-option-${index}`;
}

function subscribeCompact(callback) {
  const media = window.matchMedia(COMPACT_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function compactSnapshot() {
  return window.matchMedia(COMPACT_QUERY).matches;
}

function compactServerSnapshot() {
  return false;
}

function optionClass(active) {
  return `min-h-12 cursor-pointer border-l-4 px-4 py-2 text-sm ${
    active
      ? "border-l-custom-blue bg-custom-clear-blue dark:border-l-custom-clear-blue dark:bg-gray-800"
      : "border-l-transparent hover:bg-custom-clear-blue active:bg-custom-clear-blue dark:hover:bg-gray-800 dark:active:bg-gray-800"
  }`;
}

export default function Searchbar() {
  const [search, setSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState([]);
  const [more, setMore] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [status, setStatus] = React.useState("idle");
  const latestRequest = React.useRef(0);
  const router = useRouter();
  const compactSearch = React.useSyncExternalStore(subscribeCompact, compactSnapshot, compactServerSnapshot);

  const optionCount = suggestionOptionCount(suggestions, more);
  const listVisible =
    open && shouldRequestSuggestions(search) && (status === "ready" || status === "loading");

  const goTo = (href) => {
    if (!href) return;
    setOpen(false);
    setActiveIndex(-1);
    router.push(href);
  };

  const openFullSearch = () => {
    goTo(fullSearchHref(search));
  };

  React.useEffect(() => {
    if (!shouldRequestSuggestions(search)) {
      latestRequest.current += 1;
      return undefined;
    }

    const requestId = latestRequest.current + 1;
    latestRequest.current = requestId;
    const controller = new AbortController();
    const url = suggestionsRequestUrl(search);

    const timer = window.setTimeout(() => {
      fetch(url, { signal: controller.signal, cache: "no-store" })
        .then(async (response) => {
          if (!isLatestSuggestionResponse(requestId, latestRequest.current, controller.signal.aborted)) {
            return;
          }
          if (!response.ok) {
            setSuggestions([]);
            setMore(false);
            setActiveIndex(-1);
            setOpen(false);
            setStatus("error");
            return;
          }
          const payload = await response.json();
          if (!isLatestSuggestionResponse(requestId, latestRequest.current, controller.signal.aborted)) {
            return;
          }
          const next = readSuggestionsPayload(payload);
          setSuggestions(next.suggestions);
          setMore(next.more);
          setActiveIndex(-1);
          setOpen(true);
          setStatus("ready");
        })
        .catch((error) => {
          if (error?.name === "AbortError") return;
          if (!isLatestSuggestionResponse(requestId, latestRequest.current, controller.signal.aborted)) {
            return;
          }
          setSuggestions([]);
          setMore(false);
          setActiveIndex(-1);
          setOpen(false);
          setStatus("error");
        });
    }, SUGGESTION_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const handleClick = (event) => {
    event.preventDefault();
    openFullSearch();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      if (!listVisible) return;
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!listVisible || optionCount === 0) return;
      event.preventDefault();
      setActiveIndex((current) => nextSuggestionIndex(current, event.key === "ArrowDown" ? "down" : "up", optionCount));
      return;
    }

    if (event.key === "Enter") {
      if (!search.trim()) return;
      event.preventDefault();
      if (listVisible && activeIndex >= 0) {
        goTo(suggestionEnterHref(activeIndex, suggestions, more, search));
        return;
      }
      openFullSearch();
    }
  };

  const onChangeSearch = (event) => {
    const value = event.target.value;
    setSearch(value);
    setActiveIndex(-1);
    if (!shouldRequestSuggestions(value)) {
      setOpen(false);
      setSuggestions([]);
      setMore(false);
      setStatus("idle");
      return;
    }
    setStatus("loading");
  };

  return (
    <ContainerHeader>
      <label htmlFor="default-search" className="mb-2 text-sm font-medium text-gray-900 sr-only dark:text-white">
        Search
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
          <svg
            className="w-4 h-4 text-gray-500 dark:text-gray-400"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 20 20">
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
            />
          </svg>
        </div>
        <input
          type="search"
          id="default-search"
          value={search}
          onChange={onChangeSearch}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listVisible}
          aria-controls={listVisible ? LISTBOX_ID : undefined}
          aria-activedescendant={listVisible && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          suppressHydrationWarning
          className="block w-full py-4 ps-10 pe-32 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          placeholder={compactSearch ? PLACEHOLDER_COMPACT : PLACEHOLDER}
          required
        />
        <button
          type="button"
          onClick={handleClick}
          className={`text-white absolute end-2.5 bottom-2.5 bg-custom-blue hover:bg-custom-blue/90 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 ${glossaryFocusClass}`}>
          Rechercher
        </button>
        {listVisible ? (
          <div
            id={LISTBOX_ID}
            role="listbox"
            className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-gray-300 bg-white text-custom-grey shadow-lg dark:border-gray-600 dark:bg-black dark:text-white">
            <ul className="max-h-80 list-none overflow-auto py-1">
              {suggestions.length === 0 ? (
                <li role="status" className="px-4 py-3 text-sm text-custom-grey dark:text-white">
                  {SUGGESTION_EMPTY_LABEL}
                </li>
              ) : (
                suggestions.map((suggestion, index) => {
                  const active = index === activeIndex;
                  return (
                    <li
                      key={suggestion.href}
                      id={optionId(index)}
                      role="option"
                      aria-selected={active}
                      className={optionClass(active)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => goTo(suggestion.href)}>
                      <span className="block font-medium text-custom-grey dark:text-white">{suggestion.title}</span>
                      <span className="block text-xs text-gray-600 dark:text-gray-300">{suggestion.typeLabel}</span>
                    </li>
                  );
                })
              )}
            </ul>
            {more && suggestions.length > 0 ? (
              <div
                id={optionId(suggestions.length)}
                role="option"
                aria-selected={activeIndex === suggestions.length}
                className={`flex min-h-11 items-center border-t border-t-gray-300 font-medium dark:border-t-gray-600 ${optionClass(
                  activeIndex === suggestions.length
                )}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => openFullSearch()}>
                <span className="text-custom-blue dark:text-custom-clear-blue">{SUGGESTION_MORE_LABEL}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </ContainerHeader>
  );
}
