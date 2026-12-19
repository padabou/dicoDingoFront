import Link from "next/link";
import Container from "@/components/container";
import { categoryHref, categoryPaginationFromApi, paginationControlKind } from "@/lib/categoryList";
import { categoryCurrentPageClass, categoryPaginationClass } from "@/lib/categoryUi";

const controlClass = categoryPaginationClass;

function PaginationControl({ label, href, active }) {
  if (paginationControlKind(active) === "disabled") {
    return (
      <span aria-disabled="true" className={`${controlClass} cursor-not-allowed`}>
        {label}
      </span>
    );
  }
  return (
    <Link href={href} className={controlClass}>
      {label}
    </Link>
  );
}

export default function CategoryPagination({ category, letter, articles }) {
  const state = categoryPaginationFromApi(articles);
  if (!state.show) return null;

  const href = (page) => categoryHref(category, { letter, page });

  return (
    <Container>
      <nav aria-label="Pagination de la catégorie" className="flex flex-wrap items-center justify-center gap-2">
        <PaginationControl label="Début" href={href(state.start.page)} active={state.start.active} />
        <PaginationControl
          label="Précédent"
          href={state.previous.page ? href(state.previous.page) : undefined}
          active={state.previous.active}
        />
        <span aria-current="page" className={categoryCurrentPageClass}>
          Page {state.currentPage} / {state.totalPages}
        </span>
        <PaginationControl
          label="Suivant"
          href={state.next.page ? href(state.next.page) : undefined}
          active={state.next.active}
        />
        <PaginationControl label="Fin" href={href(state.last.page)} active={state.last.active} />
      </nav>
    </Container>
  );
}
