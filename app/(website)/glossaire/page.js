import { notFound } from "next/navigation";
import Container from "@/components/container";
import Breadcrumb from "@/components/breadcrumb";
import GlossaryBrowser from "@/components/GlossaryBrowser";
import { setBreadcrumb } from "@/components/serverContext";
import { getPublicGlossary } from "@/lib/glossary/client";
import { glossaryPageModel } from "@/lib/glossary/rules";
import { glossaryDefinitionClass } from "@/lib/glossary/ui";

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
        <div className="mt-6">
          <GlossaryBrowser entries={model.entries} letters={model.letters} />
        </div>
      </Container>
    </section>
  );
}
