"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "./components/LanguageContext";
import { useFavorites } from "./components/FavoritesContext";
import { useWardrobe } from "./components/WardrobeContext";
import GarmentIllustration from "./components/GarmentIllustration";
import { getSavedPerfumes, type StoredPerfume } from "./data/perfume-storage";
import { seededPerfumes } from "./data/perfumes";
import { categoryName, formalityName, garmentColor, garmentName, occasionName, outfitName, statusName, translate } from "./data/translations";

export default function Home() {
  const { language } = useLanguage();
  const { garmentIds: favoriteGarments, outfitIds: favoriteOutfits, perfumeIds: favoritePerfumeIds } = useFavorites();
  const { garments, outfits } = useWardrobe();
  const [savedPerfumes, setSavedPerfumes] = useState<StoredPerfume[] | null>(null);
  const [perfumeStorageError, setPerfumeStorageError] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const recent = garments.slice(0, 4);
  const featured = outfits.filter((outfit) => outfit.status !== "Draft").slice(0, 3);
  const totalPieces = garments.reduce((total, garment) => total + garment.quantity, 0);
  const ownedPerfumeCount = savedPerfumes?.filter((perfume) => perfume.list === "owned").length ?? 0;
  const wishlistPerfumeCount = savedPerfumes?.filter((perfume) => perfume.list === "wishlist").length ?? 0;
  const favoritePerfumeCount = savedPerfumes?.filter((perfume) => favoritePerfumeIds.includes(perfume.id)).length ?? 0;

  useEffect(() => {
    let active = true;
    void getSavedPerfumes(seededPerfumes).then((perfumes) => {
      if (active) setSavedPerfumes(perfumes);
    }).catch((error: unknown) => {
      console.error("Unable to load saved perfumes for the overview.", error);
      if (active) setPerfumeStorageError(true);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{t("overviewEyebrow")}</p><h1>{t("overviewTitle")}</h1></div>
        <Link className="primary-button" href="/builder"><Plus size={17} /><span className="button-label-full">{t("buildOutfit")}</span><span className="button-label-short">{t("buildOutfitShort")}</span></Link>
      </div>
      <section className="stats-grid" aria-label={t("overview")}>
        <article className="stat-card"><span>{t("garments")}</span><strong>{totalPieces}</strong><small>{t("inventoryCount")}</small></article>
        <article className="stat-card"><span>{t("savedOutfits")}</span><strong>{outfits.length}</strong><small>4 {language === "es" ? "ocasiones" : "occasions"}</small></article>
        <article className="stat-card"><span>{t("activeOutfits")}</span><strong>{outfits.filter((item) => item.status === "Active").length}</strong><small>{t("readyToWear")}</small></article>
        <Link className="stat-card stat-link" href="/perfumes"><span>{t("perfumes")}</span><strong>{savedPerfumes ? ownedPerfumeCount : "—"}</strong><small>{ownedPerfumeCount} {t("inCollection")} · {wishlistPerfumeCount} {t("inWishlist")}</small></Link>
        <Link className="stat-card stat-link" href="/favorites"><span>{t("favorites")}</span><strong>{favoriteGarments.length + favoriteOutfits.length + favoritePerfumeCount}</strong><small>{favoriteGarments.length} {t(favoriteGarments.length === 1 ? "favoriteGarmentSingular" : "favoriteGarmentCount")} · {favoriteOutfits.length} {t(favoriteOutfits.length === 1 ? "favoriteOutfitSingular" : "favoriteOutfitCount")} · {favoritePerfumeCount} {t(favoritePerfumeCount === 1 ? "favoritePerfumeSingular" : "favoritePerfumeCount")}</small></Link>
      </section>
      {perfumeStorageError && <p className="persistence-warning" role="alert">{t("perfumeStorageError")}</p>}
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">{t("wardrobe")}</p><h2>{t("recentlyAdded")}</h2></div><Link href="/wardrobe">{t("viewAll")} <ArrowUpRight size={15} /></Link></div>
        <div className="garment-grid compact stagger">
          {recent.map((garment) => (
            <article className="garment-card card" key={garment.id}>
              <div className="garment-image media"><GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} /></div>
              <div className="garment-info"><strong>{garmentName(garment, language)}</strong><span>{categoryName(garment.category, language)} · {garmentColor(garment, language)}</span></div>
            </article>
          ))}
        </div>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">{t("combinations")}</p><h2>{t("outfits")}</h2></div><Link href="/outfits">{t("viewAll")} <ArrowUpRight size={15} /></Link></div>
        <div className="outfit-grid">
          {featured.map((outfit) => (
            <Link className="outfit-card card reveal" href="/outfits" key={outfit.id}>
              <div className="outfit-preview media">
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
