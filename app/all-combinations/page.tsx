"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Heart, Search, X } from "lucide-react";
import { allCombinations } from "../data/all-combinations";
import { type Garment } from "../data/mock-wardrobe";
import { useFavorites } from "../components/FavoritesContext";
import { useLanguage } from "../components/LanguageContext";
import CombinationTabs from "../components/CombinationTabs";
import GarmentIllustration from "../components/GarmentIllustration";
import { useWardrobe } from "../components/WardrobeContext";
import { categoryName, combinationStyle, formalityName, garmentColor, garmentName, garmentShortName, itemTypeName, outfitName, sleevesName, socksName, translate } from "../data/translations";

const pageSize = 24;
type OuterwearFilter = "all" | "blazer-black-zara" | "jacket-black" | "none";
const styleOptions = ["all", "Formal / oficina", "Oficina relajada", "Smart casual / oficina"] as const;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export default function AllCombinationsPage() {
  const { language } = useLanguage();
  const { garments } = useWardrobe();
  const { isOutfitFavorite, toggleOutfitFavorite } = useFavorites();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const [query, setQuery] = useState("");
  const [outerwear, setOuterwear] = useState<OuterwearFilter>("all");
  const [style, setStyle] = useState<(typeof styleOptions)[number]>("all");
  const [page, setPage] = useState(1);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const search = normalize(query);
  const filtered = allCombinations.filter((combination) => {
    const matchesOuterwear = outerwear === "all" ||
      (outerwear === "none" ? combination.outerwearId === null : combination.outerwearId === outerwear);
    const matchesStyle = style === "all" || combination.style === style;
    const searchableText = [
      outfitName(combination, language),
      combinationStyle(combination.style, language),
      combination.style,
      sleevesName(combination.sleeves, language),
      combination.sleeves,
      socksName(combination, language),
      combination.socksRecommendation,
      combination.outerwearId ? garments.find((item) => item.id === combination.outerwearId)?.name ?? "" : t("noOuterwear"),
      ...combination.garmentIds.flatMap((id) => {
        const garment = garments.find((item) => item.id === id);
        return garment ? [garmentName(garment, language), garment.name, garmentColor(garment, language), garment.color, categoryName(garment.category, language), garment.itemType ?? ""] : [];
      }),
      ...combination.optionalGarmentIds.flatMap((id) => {
        const garment = garments.find((item) => item.id === id);
        return garment ? [garmentName(garment, language), garment.name, garmentColor(garment, language), garment.color] : [];
      }),
    ].join(" ");
    return matchesOuterwear && matchesStyle && normalize(searchableText).includes(search);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{t("combinations")}</p><h1>{t("outfits")}</h1></div>
      </div>
      <CombinationTabs active="all" />
      <p className="all-combinations-intro">{t("allCombinationsIntro")}</p>
      <div className="toolbar all-combinations-toolbar">
        <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder={t("searchAllCombinations")} /></label>
        <select className="occasion-select" value={outerwear} onChange={(event) => { setOuterwear(event.target.value as OuterwearFilter); setPage(1); }}>
          <option value="all">{t("allOuterwear")}</option>
          <option value="blazer-black-zara">{t("categoryBlazers")}</option>
          <option value="jacket-black">{t("categoryJackets")}</option>
          <option value="none">{t("noOuterwear")}</option>
        </select>
        <select className="occasion-select" value={style} onChange={(event) => { setStyle(event.target.value as (typeof styleOptions)[number]); setPage(1); }}>
          <option value="all">{t("allStyles")}</option>
          {styleOptions.slice(1).map((option) => <option value={option} key={option}>{combinationStyle(option, language)}</option>)}
        </select>
      </div>
      <p className="result-count">{filtered.length} {t("combinationCount")} · {t("page")} {currentPage} {t("of")} {pageCount}</p>
      {pageItems.length ? (
        <>
          <div className="all-combinations-grid">
            {pageItems.map((combination) => {
              const previewGarments = combination.garmentIds
                .map((id) => garments.find((garment) => garment.id === id))
                .filter((garment): garment is Garment => garment !== undefined && garment.category !== "Belts" && garment.category !== "Accessories")
                .slice(0, 4);
              const previewIds = new Set(previewGarments.map((garment) => garment.id));
              const additionalGarments = combination.garmentIds
                .map((id) => garments.find((garment) => garment.id === id))
                .filter((garment): garment is Garment => garment !== undefined && !previewIds.has(garment.id));
              const optionalGarments = combination.optionalGarmentIds
                .map((id) => garments.find((garment) => garment.id === id))
                .filter((garment): garment is Garment => garment !== undefined);
              const additionalLabels = [
                ...additionalGarments.map((garment) => garmentShortName(garment, language)),
                ...optionalGarments.map((garment) => `${garmentShortName(garment, language)} (${t("optional").toLowerCase()})`),
              ];
              return (
                <article className="all-combination-card card reveal" key={combination.id}>
                  <div className="all-combination-preview media">
                    {previewGarments.map((garment) => (
                      <div className="preview-item" key={garment.id}>
                        <GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />
                        <span className="preview-garment-name" title={garmentName(garment, language)}>{garmentShortName(garment, language)}</span>
                      </div>
                    ))}
                    {!combination.outerwearId && <span className="no-outerwear-label">{t("noOuterwear")}</span>}
                  </div>
                  <div className="all-combination-body">
                    <div className="all-combination-heading">
                      <div><p className="eyebrow">{combinationStyle(combination.style, language)}</p><strong>{outfitName(combination, language)}</strong></div>
                      <button className={`favorite-button fav ${isOutfitFavorite(combination.id) ? "is-favorite" : ""}`} type="button" aria-label={isOutfitFavorite(combination.id) ? t("removeFavorite") : t("addFavorite")} title={isOutfitFavorite(combination.id) ? t("removeFavorite") : t("addFavorite")} aria-pressed={isOutfitFavorite(combination.id)} onClick={() => toggleOutfitFavorite(combination.id)}><Heart size={17} fill={isOutfitFavorite(combination.id) ? "currentColor" : "none"} /></button>
                    </div>
                    <p className="all-combination-meta">{sleevesName(combination.sleeves, language)} · {formalityName(combination.formality, language)}</p>
                    {additionalLabels.length > 0 && <p className="all-combination-extras"><strong>{t("alsoIncludes")}:</strong> {additionalLabels.join(" · ")}</p>}
                    <p className="all-combination-socks"><strong>{t("recommendedSocks")}:</strong> {socksName(combination, language)}</p>
                    <div className="outfit-actions all-combination-actions">
                      <button className="detail-toggle" type="button" aria-expanded={detailsId === combination.id} aria-controls={`all-combination-details-${combination.id}`} onClick={() => setDetailsId(detailsId === combination.id ? null : combination.id)}>
                        {detailsId === combination.id ? t("hideOutfitDetails") : t("outfitDetails")} <ChevronDown size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="outfit-detail-panel" id={`all-combination-details-${combination.id}`} role="dialog" aria-label={`${t("outfitDetailTitle")}: ${outfitName(combination, language)}`} hidden={detailsId !== combination.id}>
                    <div className="outfit-detail-header">
                      <div><span className="eyebrow">{t("outfitDetailTitle")}</span><strong>{outfitName(combination, language)}</strong></div>
                      <button className="icon-button" type="button" aria-label={t("closeDetails")} onClick={() => setDetailsId(null)}><X size={17} /></button>
                    </div>
                    <strong className="outfit-items-heading">{t("selectedItems")}</strong>
                    <ul>
                      {combination.garmentIds.map((id) => {
                        const garment = garments.find((item) => item.id === id);
                        return garment ? <li key={id}><span className="color-swatch" style={{ backgroundColor: garment.tone }} />{itemTypeName(garment.itemType, language) ?? categoryName(garment.category, language)}: {garmentName(garment, language)} · {garmentColor(garment, language)}</li> : null;
                      })}
                      {combination.optionalGarmentIds.map((id) => {
                        const garment = garments.find((item) => item.id === id);
                        return garment ? <li key={id}><span className="color-swatch" style={{ backgroundColor: garment.tone }} />{t("optionalChain")}</li> : null;
                      })}
                    </ul>
                    <div className="outfit-detail-footer">
                      <p><strong>{t("recommendedSocks")}:</strong> {socksName(combination, language)}</p>
                      <p><strong>{t("sleeves")}:</strong> {sleevesName(combination.sleeves, language)}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filtered.length > pageSize && (
            <nav className="pagination" aria-label={t("pagination")}>
              <button className="secondary-button" type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} />{t("previousPage")}</button>
              <span>{t("page")} {currentPage} {t("of")} {pageCount}</span>
              <button className="secondary-button" type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>{t("nextPage")}<ChevronRight size={16} /></button>
            </nav>
          )}
        </>
      ) : <div className="empty-state"><h3>{t("noCombinations")}</h3><p>{t("adjustCombinationSearch")}</p></div>}
    </div>
  );
}
