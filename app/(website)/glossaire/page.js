import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/container";
import Breadcrumb from "@/components/breadcrumb";
import { setBreadcrumb } from "@/components/serverContext";
import { getPublicGlossary } from "@/lib/glossary/client";
import { glossaryImageAlt, glossaryPageModel } from "@/lib/glossary/rules";
import {
  glossaryDefinitionClass,
  glossaryFocusClass,
  glossaryLetterJumpLabel,
  glossaryLinkClass
} from "@/lib/glossary/ui";

export const revalidate = 3600;

export async function generateMetadata() {
  const model = glossaryPageModel(await getPublicGlossary());
  if (!model) {
    return { title: "Page introuvable", robots: { index: false, follow: false } };
  }
  return {
    title: model.title,
    description: model.metaDescription,
    alternates: { canonical: "/glossaire" },
    robots: { index: true, follow: true }
  };
}

export default async function GlossairePage() {
  const model = glossaryPageModel(await getPublicGlossary());
  if (!model) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_URL || "https://equidico.fr";

  setBreadcrumb([
    { name: "Accueil", item: siteUrl },
    { name: "Glossaire", item: `${siteUrl}/glossaire` }
  ]);

  return (
    <section>
      <Breadcrumb />
      <Container>
        <h1 className="text-3xl font-semibold tracking-tight text-custom-blue dark:text-white lg:text-4xl">
          {model.title}
        </h1>
        {model.intro ? (
          <p className={`mt-4 ${glossaryDefinitionClass}`}>{model.intro}</p>
        ) : null}
        <nav aria-label={glossaryLetterJumpLabel} className="mt-6">
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {model.letters.map((letter) => (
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
        <div className="mt-8 space-y-10">
          {model.groups.map((group) => (
            <section key={group.letter} id={`lettre-${group.letter.toLowerCase()}`} className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-custom-blue dark:text-white">{group.letter}</h2>
              <GlossaryEntries entries={group.entries} />
            </section>
          ))}
          {model.rest.length > 0 ? (
            <section id="lettre-autres" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold text-custom-blue dark:text-white">Autres</h2>
              <GlossaryEntries entries={model.rest} />
            </section>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

function GlossaryEntries({ entries }) {
  return (
    <ul className="mt-4 list-none space-y-8 p-0">
      {entries.map((entry) => (
        <li key={entry.id} id={entry.id} className="scroll-mt-24">
          {entry.kind === "redirect" ? (
            <p className={glossaryDefinitionClass}>
              <a
                href={`#${entry.redirectToId}`}
                className={`font-semibold ${glossaryLinkClass} ${glossaryFocusClass}`}
              >
                {entry.term}
              </a>
              {" "}renvoie à l&apos;entrée {entry.redirectToTerm}.
            </p>
          ) : (
            <article className="grid gap-4 md:grid-cols-[12rem_1fr]">
              <Image
                src={entry.photoUrl}
                alt={glossaryImageAlt(entry)}
                width={192}
                height={192}
                className={`h-48 w-48 rounded-md bg-custom-clear-blue ${entry.photoFallback ? "object-contain p-4" : "object-cover"}`}
              />
              <div>
                <h3 className="text-xl font-semibold text-custom-grey dark:text-white">{entry.term}</h3>
                <p className={`mt-2 ${glossaryDefinitionClass}`}>{entry.definition}</p>
                {entry.linkHref ? (
                  <p className="mt-3">
                    <Link
                      href={entry.linkHref}
                      className={`${glossaryLinkClass} ${glossaryFocusClass}`}
                    >
                      {entry.linkLabel}
                    </Link>
                  </p>
                ) : null}
              </div>
            </article>
          )}
        </li>
      ))}
    </ul>
  );
}
