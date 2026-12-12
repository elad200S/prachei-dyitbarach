import type { Article } from "./articles/types";
import { article as freshBouquet } from "./articles/how-to-keep-bouquet-fresh";
import { article as birthday } from "./articles/which-bouquet-for-birthday";
import { article as newMom } from "./articles/gift-for-new-mom";
import { article as anniversary } from "./articles/anniversary-flowers";
import { article as roseColors } from "./articles/rose-colors-meaning";
import { article as bridal } from "./articles/choosing-bridal-bouquet";
import { article as getWell } from "./articles/get-well-flowers";
import { article as plantCare } from "./articles/plant-gift-care";
import { article as business } from "./articles/business-flower-gifts";

export type { Article, ArticleSection } from "./articles/types";

export const articles: Article[] = [
  freshBouquet,
  birthday,
  newMom,
  anniversary,
  roseColors,
  bridal,
  getWell,
  plantCare,
  business,
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
