"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useLanguage } from "./components/LanguageContext";
import { useFavorites } from "./components/FavoritesContext";
import { useWardrobe } from "./components/WardrobeContext";
import GarmentIllustration from "./components/GarmentIllustration";
import { categoryName, formalityName, garmentColor, garmentName, occasionName, outfitName, statusName, translate } from "./data/translations";

export default function Home() {
  const { language } = useLanguage();
  const { garmentIds: favoriteGarments, outfitIds: favoriteOutfits } = useFavorites();
  const { garments, outfits } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const recent = garments.slice(0, 4);
  const featured = outfits.filter((outfit) => outfit.status !== "Draft").slice(0, 3);
  const totalPieces = garments.reduce((total, garment) => total + garment.quantity, 0);

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{t("overviewEyebrow")}</p><h1>{t("overviewTitle")}</h1></div>
        <Link className="primary-button" href="/builder"><Plus size={17} />{t("buildOutfit")}</Link>
      </div>
      <section className="stats-grid" aria-label={t("overview")}>
        <article className="stat-card"><span>{t("garments")}</span><strong>{totalPieces}</strong><small>{t("inventoryCount")}</small></article>
        <article className="stat-card"><span>{t("savedOutfits")}</span><strong>{outfits.length}</strong><small>4 {language === "es" ? "ocasiones" : "occasions"}</small></article>
        <article className="stat-card"><span>{t("activeOutfits")}</span><strong>{outfits.filter((item) => item.status === "Active").length}</strong><small>{t("readyToWear")}</small></article>
        <Link className="stat-card stat-link" href="/favorites"><span>{t("favorites")}</span><strong>{favoriteGarments.length + favoriteOutfits.length}</strong><small>{favoriteGarments.length} {t(favoriteGarments.length === 1 ? "favoriteGarmentSingular" : "favoriteGarmentCount")} · {favoriteOutfits.length} {t(favoriteOutfits.length === 1 ? "favoriteOutfitSingular" : "favoriteOutfitCount")}</small></Link>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">{t("wardrobe")}</p><h2>{t("recentlyAdded")}</h2></div><Link href="/wardrobe">{t("viewAll")} <ArrowUpRight size={15} /></Link></div>
        <div className="garment-grid compact">
          {recent.map((garment) => (
            <article className="garment-card" key={garment.id}>
              <div className="garment-image"><GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} /></div>
              <div className="garment-info"><strong>{garmentName(garment, language)}</strong><span>{categoryName(garment.category, language)} · {garmentColor(garment, language)}</span></div>
            </article>
          ))}
        </div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">{t("combinations")}</p><h2>{t("outfits")}</h2></div><Link href="/outfits">{t("viewAll")} <ArrowUpRight size={15} /></Link></div>
        <div className="outfit-grid">
          {featured.map((outfit) => (
            <Link className="outfit-card" href="/outfits" key={outfit.id}>
              <div className="outfit-preview">
                {outfit.garmentIds.slice(0, 4).map((id) => {
                  const garment = garments.find((item) => item.id === id);
                  return garment ? <div key={id} className="preview-item"><GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />{(garment.category === "Blazers" || garment.category === "Jackets") && <span className="preview-type-label">{categoryName(garment.category, language)}</span>}</div> : null;
                })}
              </div>
              <div className="outfit-info"><div><strong>{outfitName(outfit, language)}</strong><span>{occasionName(outfit.occasion, language)} · {formalityName(outfit.formality, language)}</span></div><span className={`status ${outfit.status.toLowerCase()}`}>{statusName(outfit.status, language)}</span></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
