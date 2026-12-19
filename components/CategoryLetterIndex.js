import Link from "next/link";
import { categoryHref } from "@/lib/categoryList";
import { categoryLetterClass } from "@/lib/categoryUi";

const linkClass = categoryLetterClass;

export default function CategoryLetterIndex({ category, letters, activeLetter }) {
  const items = Array.isArray(letters) ? letters : [];

  return (
    <nav aria-label="Index A à Z" className="mt-6">
      <ul className="flex list-none flex-wrap gap-2 p-0">
        <li>
          <Link
            href={categoryHref(category)}
            aria-current={activeLetter ? undefined : "true"}
            className={`${linkClass} ${activeLetter ? "" : "border-custom-blue font-semibold underline"}`}
          >
            Toutes
          </Link>
        </li>
        {items.map((letter) => {
          const current = activeLetter === letter;
          return (
            <li key={letter}>
              <Link
                href={categoryHref(category, { letter })}
                aria-current={current ? "true" : undefined}
                aria-label={letter}
                className={`${linkClass} ${current ? "border-custom-blue font-semibold underline" : ""}`}
              >
                {letter}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
