"use client";

import Link from "next/link";
import { allCombinations } from "../data/all-combinations";
import { translate } from "../data/translations";
import { useLanguage } from "./LanguageContext";
import { useWardrobe } from "./WardrobeContext";

export default function CombinationTabs({ active }: { active: "best" | "all" }) {
  const { language } = useLanguage();
  const { outfits } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  return (
    <nav className="combination-tabs" aria-label={t("combinationViews")}>
      <Link className="combination-tab" href="/outfits" aria-current={active === "best" ? "page" : undefined}>
        <span>{t("bestCombinations")}</span>
        <span className="combination-tab-count">{outfits.length}</span>
      </Link>
      <Link className="combination-tab" href="/all-combinations" aria-current={active === "all" ? "page" : undefined}>
        <span>{t("allCombinations")}</span>
        <span className="combination-tab-count">{allCombinations.length}</span>
      </Link>
    </nav>
  );
}
