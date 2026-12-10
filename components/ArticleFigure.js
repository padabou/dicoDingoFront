export default function ArticleFigure({ src, alt }) {
  if (!src) {
    return null;
  }

  const caption = typeof alt === "string" ? alt.trim() : "";

  return (
    <figure className="article-figure">
      {/* eslint-disable-next-line @next/next/no-img-element -- CMS remote URLs */}
      <img src={src} alt={caption || "Illustration de la fiche"} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
