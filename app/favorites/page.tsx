"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Droplets, Heart, ArrowUpRight } from "lucide-react";
import { allCombinations } from "../data/all-combinations";
import { getSavedCustomPerfumeNotes, getSavedPerfumes, type CustomPerfumeNote, type StoredPerfume } from "../data/perfume-storage";
import { seededPerfumes } from "../data/perfumes";
import { useFavorites } from "../components/FavoritesContext";
import { useLanguage } from "../components/LanguageContext";
import { useWardrobe } from "../components/WardrobeContext";
import GarmentIllustration from "../components/GarmentIllustration";
import PerfumeNoteGroups from "../components/PerfumeNoteGroups";
import PerfumeOccasion from "../components/PerfumeOccasion";
import { categoryName, combinationStyle, formalityName, garmentColor, garmentName, itemTypeName, occasionName, outfitName, sleevesName, socksName, translate } from "../data/translations";

type FavoritePerfume = StoredPerfume & { imageSrc: string | null };

export default function FavoritesPage() {
  const { language } = useLanguage();
  const { garmentIds, outfitIds, perfumeIds, toggleGarmentFavorite, toggleOutfitFavorite, togglePerfumeFavorite } = useFavorites();
  const { garments, outfits } = useWardrobe();
  const [perfumes, setPerfumes] = useState<FavoritePerfume[]>([]);
  const [customPerfumeNotes, setCustomPerfumeNotes] = useState<CustomPerfumeNote[]>([]);
  const [loadingPerfumes, setLoadingPerfumes] = useState(true);
  const [perfumeStorageError, setPerfumeStorageError] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const favoriteGarments = garments.filter((garment) => garmentIds.includes(garment.id));
  const favoriteOutfits = [...outfits, ...allCombinations].filter((outfit) => outfitIds.includes(outfit.id));
  const favoritePerfumes = perfumes.filter((perfume) => perfumeIds.includes(perfume.id));

  useEffect(() => {
    let active = true;
    const objectUrls = new Set<string>();
    void Promise.all([
      getSavedPerfumes(seededPerfumes),
      getSavedCustomPerfumeNotes().catch((error: unknown) => {
        console.error("Unable to load custom perfume notes for favorites.", error);
        return null;
      }),
    ]).then(([savedPerfumes, savedCustomNotes]) => {
      if (!active) return;
      if (savedCustomNotes) {
        setCustomPerfumeNotes(savedCustomNotes);
      } else {
        setPerfumeStorageError(true);
      }
      setPerfumes(savedPerfumes.map((perfume) => {
        let imageSrc: string | null;
        if (typeof perfume.image === "string") {
          imageSrc = perfume.image;
        } else if (perfume.image instanceof Blob) {
          imageSrc = URL.createObjectURL(perfume.image);
          objectUrls.add(imageSrc);
        } else {
          imageSrc = null;
        }
        return { ...perfume, imageSrc };
      }));
      setLoadingPerfumes(false);
    }).catch((error: unknown) => {
      console.error("Unable to load saved perfumes for favorites.", error);
      if (active) {
        setPerfumeStorageError(true);
        setLoadingPerfumes(false);
      }
    });

    return () => {
      active = false;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">{t("privateWardrobe")}</p><h1>{t("favorites")}</h1></div></div>
      {perfumeStorageError && <p className="persistence-warning" role="alert">{t("perfumeStorageError")}</p>}
      {favoriteGarments.length === 0 && favoriteOutfits.length === 0 && favoritePerfumes.length === 0 && !loadingPerfumes ? (
        <div className="empty-state favorites-empty">
          <Heart size={25} />
          <h3>{t("emptyFavoritesTitle")}</h3>
          <p>{t("emptyFavoritesDescription")}</p>
          <div className="favorites-empty-actions">
            <Link className="secondary-button" href="/wardrobe">{t("browseWardrobe")}</Link>
            <Link className="secondary-button" href="/perfumes">{t("browsePerfumes")}</Link>
            <Link className="primary-button" href="/outfits">{t("browseOutfits")}</Link>
          </div>
        </div>
      ) : (
        <>
          <section className="content-section favorites-section">
            <div className="section-heading">
              <div className="favorites-heading-title">
                <h2>{t("favoriteGarmentsSection")}</h2>
                <span className="perfume-count-badge" aria-label={`${favoriteGarments.length} ${t(favoriteGarments.length === 1 ? "favoriteGarmentSingular" : "favoriteGarmentCount")}`}>{favoriteGarments.length}</span>
              </div>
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
                        <button className="favorite-button fav is-favorite" type="button" aria-label={t("removeFavorite")} title={t("removeFavorite")} aria-pressed="true" onClick={() => toggleGarmentFavorite(garment.id)}><Heart size={17} fill="currentColor" /></button>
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
              <div className="favorites-heading-title">
                <h2>{t("favoriteOutfitsSection")}</h2>
                <span className="perfume-count-badge" aria-label={`${favoriteOutfits.length} ${t(favoriteOutfits.length === 1 ? "favoriteOutfitSingular" : "favoriteOutfitCount")}`}>{favoriteOutfits.length}</span>
              </div>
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
                      <button className="favorite-button fav is-favorite" type="button" aria-label={t("removeFavorite")} title={t("removeFavorite")} aria-pressed="true" onClick={() => toggleOutfitFavorite(outfit.id)}><Heart size={17} fill="currentColor" /></button>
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
          <section className="content-section favorites-section">
            <div className="section-heading">
              <div className="favorites-heading-title">
                <h2>{t("favoritePerfumesSection")}</h2>
                <span className="perfume-count-badge" aria-label={`${favoritePerfumes.length} ${t(favoritePerfumes.length === 1 ? "favoritePerfumeSingular" : "favoritePerfumeCount")}`}>{favoritePerfumes.length}</span>
              </div>
              <Link href="/perfumes">{t("browsePerfumes")} <ArrowUpRight size={15} /></Link>
            </div>
            {loadingPerfumes ? (
              <p className="perfume-loading" role="status">{t("loadingPerfumes")}</p>
            ) : favoritePerfumes.length ? (
              <div className="perfume-grid">
                {favoritePerfumes.map((perfume) => (
                  <article className="perfume-card" key={perfume.id}>
                    <div className="perfume-image float">
                      {perfume.imageSrc ? (
                        <Image src={perfume.imageSrc} alt={perfume.name} fill sizes="(max-width: 700px) 100vw, (max-width: 980px) 50vw, 33vw" unoptimized />
                      ) : (
                        <div className="perfume-image-placeholder" aria-label={t("noPerfumePhoto")}>
                          <Droplets size={28} />
                          <span>{t("noPerfumePhoto")}</span>
                        </div>
                      )}
                      <button
                        className="favorite-button perfume-favorite-button fav is-favorite"
                        type="button"
                        aria-label={`${t("removeFavorite")}: ${perfume.name}`}
                        title={t("removeFavorite")}
                        aria-pressed="true"
                        onClick={() => togglePerfumeFavorite(perfume.id)}
                      >
                        <Heart size={17} fill="currentColor" />
                      </button>
                    </div>
                    <div className="perfume-info">
                      <div className="perfume-title-row">
                        <div>
                          <h3>{perfume.name}</h3>
                          {perfume.brand && <span className="perfume-brand">{perfume.brand}</span>}
                        </div>
                        <span className="perfume-badge">{perfume.list === "wishlist" ? t("desired") : t("myPerfumes")}</span>
                      </div>
                      <p className="perfume-meta">{[perfume.concentration, perfume.size].filter(Boolean).join(" · ")}</p>
                      <PerfumeOccasion occasion={perfume.occasion} language={language} />
                      <PerfumeNoteGroups notes={perfume.notes} language={language} customNotes={customPerfumeNotes} />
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
