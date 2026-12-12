export interface ArticleSection {
  heading: string;
  // Text may contain inline links in the form [text](/path).
  paragraphs?: string[];
  list?: string[];
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  image: { src: string; alt: string };
  // Products shown at the end of the article. Missing/deleted slugs are skipped.
  productSlugs: string[];
  intro: string;
  sections: ArticleSection[];
  cta: { text: string; href: string };
}
