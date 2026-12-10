"use client";

import Link from "next/link";
import { Heart, ArrowUpRight } from "lucide-react";
import { allCombinations } from "../data/all-combinations";
import { useFavorites } from "../components/FavoritesContext";
import { useLanguage } from "../components/LanguageContext";
import { useWardrobe } from "../components/WardrobeContext";
import GarmentIllustration from "../components/GarmentIllustration";
import { categoryName, combinationStyle, formalityName, garmentColor, garmentName, itemTypeName, occasionName, outfitName, sleevesName, socksName, translate } from "../data/translations";

export default function FavoritesPage() {
  const { language } = useLanguage();
  const { garmentIds, outfitIds, toggleGarmentFavorite, toggleOutfitFavorite } = useFavorites();
  const { garments, outfits } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const favoriteGarments = garments.filter((garment) => garmentIds.includes(garment.id));
  const favoriteOutfits = [...outfits, ...allCombinations].filter((outfit) => outfitIds.includes(outfit.id));

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">{t("privateWardrobe")}</p><h1>{t("favorites")}</h1></div></div>
      {favoriteGarments.length === 0 && favoriteOutfits.length === 0 ? (
        <div className="empty-state favorites-empty">
          <Heart size={25} />
          <h3>{t("emptyFavoritesTitle")}</h3>
          <p>{t("emptyFavoritesDescription")}</p>
          <div className="favorites-empty-actions">
            <Link className="secondary-button" href="/wardrobe">{t("browseWardrobe")}</Link>
            <Link className="primary-button" href="/outfits">{t("browseOutfits")}</Link>
          </div>
        </div>
      ) : (
        <>
          <section className="content-section favorites-section">
            <div className="section-heading">
              <div><p className="eyebrow">{favoriteGarments.length}</p><h2>{t("favoriteGarmentsSection")}</h2></div>
              <Link href="/wardrobe">{t("browseWardrobe")} <ArrowUpRight size={15} /></Link>
            </div>
            {favoriteGarments.length ? (
              <div className="garment-grid">
                {favoriteGarments.map((garment) => (
                  <article className="garment-card" key={garment.id}>
                    <div className="garment-image"><GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} /></div>
                    <div className="garment-info">
                      <div className="garment-title-row">
                        <strong>{garmentName(garment, language)}</strong>
                        <button className="favorite-button is-favorite" type="button" aria-label={t("removeFavorite")} aria-pressed="true" onClick={() => toggleGarmentFavorite(garment.id)}><Heart size={17} fill="currentColor" /></button>
                      </div>
                      <span>{categoryName(garment.category, language)} · {garmentColor(garment, language)}</span>
                      {garment.brand && <span>{t("brand")}: {garment.brand}</span>}
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="empty-state favorites-group-empty"><p>{t("noFavorites")}</p></div>}
          </section>
          <section className="content-section favorites-section">
            <div className="section-heading">
              <div><p className="eyebrow">{favoriteOutfits.length}</p><h2>{t("favoriteOutfitsSection")}</h2></div>
              <Link href="/outfits">{t("browseOutfits")} <ArrowUpRight size={15} /></Link>
            </div>
            {favoriteOutfits.length ? (
              <div className="outfit-grid">
                {favoriteOutfits.map((outfit) => (
                  <article className="outfit-card" key={outfit.id}>
                    <div className="outfit-preview">
                      {outfit.garmentIds.slice(0, 5).map((id) => {
                        const garment = garments.find((item) => item.id === id);
                        return garment ? <div className="preview-item" key={id}><GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />{(garment.category === "Blazers" || garment.category === "Jackets") && <span className="preview-type-label">{categoryName(garment.category, language)}</span>}</div> : null;
                      })}
                    </div>
                    <div className="outfit-info">
                      <div><strong>{outfitName(outfit, language)}</strong><span>{"style" in outfit && typeof outfit.style === "string" ? combinationStyle(outfit.style, language) : `${occasionName(outfit.occasion, language)} · ${formalityName(outfit.formality, language)}`}</span></div>
                      <button className="favorite-button is-favorite" type="button" aria-label={t("removeFavorite")} aria-pressed="true" onClick={() => toggleOutfitFavorite(outfit.id)}><Heart size={17} fill="currentColor" /></button>
                    </div>
                    <div className="favorite-outfit-items">
                      {outfit.garmentIds.map((id) => {
                        const garment = garments.find((item) => item.id === id);
                        return garment ? <span key={id}>{itemTypeName(garment.itemType, language) ?? categoryName(garment.category, language)}: {garmentName(garment, language)}</span> : null;
                      })}
                      {outfit.optionalGarmentIds.map((id) => {
                        const garment = garments.find((item) => item.id === id);
                        return garment ? <span key={id}>{t("optionalChain")}</span> : null;
                      })}
                      <span>{t("recommendedSocks")}: {socksName(outfit, language)}</span>
                      {"sleeves" in outfit && typeof outfit.sleeves === "string" && <span>{t("sleeves")}: {sleevesName(outfit.sleeves, language)}</span>}
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="empty-state favorites-group-empty"><p>{t("noFavorites")}</p></div>}
          </section>
        </>
      )}
    </div>
  );
}
