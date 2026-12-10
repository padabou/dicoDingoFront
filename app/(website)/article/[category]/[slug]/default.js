import Image from "next/image";
import Link from "next/link";
import Container from "@/components/container";
import { notFound } from "next/navigation";
import ReactHtmlParser from "html-react-parser";
import { parseISO, format } from "date-fns";
import AdBanner from "@/components/AdBanner";
import { AD_SLOTS } from "@/lib/adsense";
import { cx } from "@/utils/all";

import AuthorCard from "@/components/blog/authorCard";
import SocialShare from "@/components/SocialShare";
import ArticleToc from "@/components/ArticleToc";
import ArticleFigure from "@/components/ArticleFigure";
import ArticleRelated from "@/components/ArticleRelated";
import BackToTop from "@/components/BackToTop";

function headingTag(level, title, anchor) {
  if (!title) {
    return null;
  }
  const Tag = level;
  return <Tag id={anchor || undefined}>{title}</Tag>;
}

function renderSectionBranch({ title, anchor, text, picture, picture_alt, subContent }) {
  return (
    <div key={title || anchor}>
      {headingTag("h2", title, anchor)}
      {text ? <div>{ReactHtmlParser(text)}</div> : null}
      <ArticleFigure src={picture} alt={picture_alt} />
      {subContent?.map((child) => (
        <div key={child.title || child.anchor}>
          {headingTag("h3", child.title, child.anchor)}
          {child.text ? <div>{ReactHtmlParser(child.text)}</div> : null}
          <ArticleFigure src={child.picture} alt={child.picture_alt} />
          {child.subContent?.map((grand) => (
            <div key={grand.title || grand.anchor}>
              {headingTag("h4", grand.title, grand.anchor)}
              {grand.text ? <div>{ReactHtmlParser(grand.text)}</div> : null}
              <ArticleFigure src={grand.picture} alt={grand.picture_alt} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Post(props) {
  const { loading, post, category, categoryLabel, shareUrl } = props;

  const slug = post?.slug;

  if (!loading && !slug) {
    notFound();
  }

  const imageProps = post?.picture
    ? post?.picture
    : `${process.env.NEXT_PUBLIC_PICTURE_PATH}${process.env.NEXT_PUBLIC_DEFAULT_PICTURE}`;

  const readingTime = post.readingTime;

  const isNumeric = !isNaN(readingTime) && readingTime !== null && readingTime !== "";
  const categoryHref = category ? `/article/${category}` : "/article";
  const categoryBackLabel = categoryLabel || "la catégorie";
  const readingLabel = isNumeric
    ? `${Number(readingTime)} min de lecture`
    : readingTime || "5 min de lecture";
  const tocItems = (post.content || []).filter(
    (section) => section?.title && section?.anchor
  );
  const hasToc = tocItems.length >= 2;

  return (
    <>
      <BackToTop />
      <Container className="!pt-0">
        {imageProps && (
          <div className="relative z-0 mx-auto aspect-video max-w-4xl overflow-hidden lg:rounded-lg">
            <Image
              src={imageProps}
              alt={post?.pictureAlt || "Thumbnail"}
              loading="eager"
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        <div
          className={cx(
            "mt-8 lg:grid lg:justify-center lg:gap-x-10 xl:gap-x-8",
            hasToc
              ? "lg:grid-cols-[13rem_minmax(0,65ch)] xl:grid-cols-[13rem_minmax(0,65ch)_11rem]"
              : "lg:grid-cols-[minmax(0,65ch)] xl:grid-cols-[minmax(0,65ch)_11rem]"
          )}
        >
          {hasToc ? (
            <ArticleToc
              sections={post.content}
              className="mb-8 lg:sticky lg:top-8 lg:col-start-1 lg:row-start-1 lg:mb-0 lg:self-start"
            />
          ) : null}

          <div
            className={cx(
              "min-w-0 lg:row-start-1",
              hasToc ? "lg:col-start-2" : "lg:col-start-1"
            )}
          >
            <header className="mb-4">
              <h1 className="font-sans text-3xl font-semibold tracking-tight text-custom-blue dark:text-white lg:text-[2.25rem] lg:leading-snug">
                {post.h1Title}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-sm text-gray-600 dark:text-gray-400">
                {categoryLabel ? (
                  <>
                    <Link
                      href={categoryHref}
                      className="font-medium text-custom-blue underline-offset-2 hover:underline"
                    >
                      {categoryLabel}
                    </Link>
                    <span aria-hidden="true">·</span>
                  </>
                ) : null}
                <time dateTime={post?.publishedAt || post.createdAt}>
                  {format(parseISO(post?.publishedAt || post.createdAt), "dd/MM/yyyy")}
                </time>
                <span aria-hidden="true">·</span>
                <span>{readingLabel}</span>
              </p>
              <SocialShare
                url={shareUrl}
                title={post?.h1Title || post?.title}
                className="mt-4"
              />
            </header>

            <article className="article-body my-3">
              {post?.intro && (
                <div className="article-intro">{ReactHtmlParser(post.intro)}</div>
              )}

              {post.content?.map((section) => renderSectionBranch(section))}

              {post?.conclusion && (
                <div>
                  <h2 id="conclusion">Conclusion</h2>
                  <div>{ReactHtmlParser(post.conclusion)}</div>
                </div>
              )}

              <SocialShare
                url={shareUrl}
                title={post?.h1Title || post?.title}
                className="my-8 font-sans"
              />
            </article>

            <AdBanner
              slot={AD_SLOTS.banner}
              format="horizontal"
              className="article-ad"
            />
          </div>

          <aside
            className={cx(
              "hidden xl:row-start-1 xl:block xl:self-start",
              hasToc ? "xl:col-start-3" : "xl:col-start-2"
            )}
          >
            <div className="sticky top-8">
              <AdBanner slot={AD_SLOTS.sidebar} format="sidebar" />
            </div>
          </aside>
        </div>

        <div className="mb-7 mt-7 flex justify-center">
          <Link
            href={categoryHref}
            className="rounded-full bg-custom-blue px-5 py-2 text-lg font-medium text-white hover:bg-custom-blue/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue focus-visible:ring-offset-2"
          >
            ← Retour à {categoryBackLabel}
          </Link>
        </div>

        {post.author && <AuthorCard author={post.author} />}
        <ArticleRelated articles={post?.articleProposal} />
      </Container>
    </>
  );
}
