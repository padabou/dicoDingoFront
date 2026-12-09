import { cx } from "@/utils/all";
import { parseISO, format } from "date-fns";
import React from "react";

export default function PostAside({
  post,
  aspect,
  preloadImage,
  featured = false
}) {
  const imageSrc = post?.picture
      ? post?.picture
      : `${process.env.NEXT_PUBLIC_PICTURE_PATH}${process.env.NEXT_PUBLIC_DEFAULT_PICTURE}`;
  const articleHref = `/article/${post?.type ? `${post?.type?.toLowerCase().replace("_", "-")}/` : ""}${post?.slug}`;


  return (
    <>
      <div
        className={cx(
          "flex items-start space-x-3 mb-4"
        )}>
        <img src={imageSrc} alt={post?.pictureAlt}
             className="w-20 h-16 object-cover rounded"/>
          <div>
            <p className="text-sm font-semibold text-custom-blue leading-tight hover:text-custom-grey">
              <a href={articleHref}>{post?.title}</a>
            </p>
            <span className="text-xs text-gray-700">
              <time
                className="text-sm"
                dateTime={post?.publishedAt || post?.createdAt}>
              {format(
                  parseISO(post?.publishedAt || post?.createdAt),
                  "dd/MM/yyyy"
              )}
              </time>
            </span>
          </div>
      </div>
    </>
  );
}
