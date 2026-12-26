import React from "react";
import Link from "next/link";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { AFFILIATE_REL, isExternalUrl } from "./site";
import { TallyScoreCard } from "@/components/mdx/TallyScoreCard";
import { ComparisonTable } from "@/components/mdx/ComparisonTable";
import { ProsConsBox } from "@/components/mdx/ProsConsBox";
import { AffiliateButton } from "@/components/mdx/AffiliateButton";
import { CustomerReviewsBox } from "@/components/mdx/CustomerReviewsBox";

function SmartAnchor(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { href = "", children, ...rest } = props;
  if (isExternalUrl(href)) {
    return (
      <a href={href} target="_blank" rel={AFFILIATE_REL} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}

export const mdxComponents = {
  a: SmartAnchor,
  TallyScoreCard,
  ComparisonTable,
  ProsConsBox,
  AffiliateButton,
  CustomerReviewsBox,
};

export async function renderMdxContent(source: string) {
  const { default: MDXContent } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug],
  });
  return <MDXContent components={mdxComponents} />;
}
