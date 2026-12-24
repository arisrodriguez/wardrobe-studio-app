"use client";

import { useState, type FormEvent } from "react";
import { ChevronDown, Heart, Pencil, Search, Trash2, X } from "lucide-react";
import { type Outfit, type OutfitStatus } from "../data/mock-wardrobe";
import { useLanguage } from "../components/LanguageContext";
import { useFavorites } from "../components/FavoritesContext";
import { useWardrobe } from "../components/WardrobeContext";
import ConfirmDialog from "../components/ConfirmDialog";
import CombinationTabs from "../components/CombinationTabs";
import GarmentIllustration from "../components/GarmentIllustration";
import { categoryName, formalityName, garmentColor, garmentName, garmentShortName, itemTypeName, occasionName, outfitName, outfitNote, socksName, statusName, translate } from "../data/translations";

const statuses = ["All", "Recommended", "Active", "Inactive", "Draft"] as const;
const outfitStatuses: OutfitStatus[] = ["Recommended", "Active", "Inactive", "Draft"];
type OutfitDraft = Pick<Outfit, "name" | "occasion" | "formality" | "status" | "garmentIds" | "socksRecommendation" | "notes">;

function createDraft(outfit: Outfit): OutfitDraft {
  return {
    name: outfit.name,
    occasion: outfit.occasion,
    formality: outfit.formality,
    status: outfit.status,
    garmentIds: [...outfit.garmentIds],
    socksRecommendation: outfit.socksRecommendation,
    notes: outfit.notes,
  };
}

export default function OutfitsPage() {
  const { language } = useLanguage();
  const { isOutfitFavorite, toggleOutfitFavorite } = useFavorites();
  const { garments, outfits, updateOutfit, deleteOutfit } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [query, setQuery] = useState("");
  const [occasion, setOccasion] = useState("All occasions");
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [editingOutfit, setEditingOutfit] = useState<Outfit | null>(null);
  const [draft, setDraft] = useState<OutfitDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Outfit | null>(null);
  const [formError, setFormError] = useState("");
  const filtered = outfits.filter((outfit) =>
    (status === "All" || outfit.status === status) &&
    (occasion === "All occasions" || outfit.occasion === occasion) &&
    [
      outfitName(outfit, language),
      outfit.name,
      outfit.notes,
      ...outfit.garmentIds.map((id) => {
        const garment = garments.find((item) => item.id === id);
        return garment ? `${garmentName(garment, language)} ${garmentColor(garment, language)}` : "";
      }),
    ].some((value) => value.toLowerCase().includes(query.toLowerCase()))
  );

  const toggleStatus = (outfit: Outfit) => updateOutfit({
    ...outfit,
    status: outfit.status === "Active" ? "Inactive" : "Active",
  });

  const openEdit = (outfit: Outfit) => {
    setEditingOutfit(outfit);
    setDraft(createDraft(outfit));
    setFormError("");
  };

  const closeEdit = () => {
    setEditingOutfit(null);
    setDraft(null);
    setFormError("");
  };

  const saveOutfit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingOutfit || !draft) return;
    if (!draft.garmentIds.length) {
      setFormError(t("noGarmentsSelected"));
      return;
    }
    updateOutfit({ ...editingOutfit, ...draft });
    closeEdit();
  };

  const toggleGarment = (garmentId: string) => {
    setDraft((current) => current ? {
      ...current,
      garmentIds: current.garmentIds.includes(garmentId)
        ? current.garmentIds.filter((id) => id !== garmentId)
        : [...current.garmentIds, garmentId],
    } : current);
    setFormError("");
  };

  const confirmDeleteOutfit = () => {
    if (!pendingDelete) return;
    deleteOutfit(pendingDelete.id);
    setPendingDelete(null);
    if (detailsId === pendingDelete.id) setDetailsId(null);
  };

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">{t("combinations")}</p><h1>{t("outfits")}</h1></div></div>
      <CombinationTabs active="best" />
      <div className="toolbar outfits-toolbar">
        <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchOutfits")} /></label>
        <div className="category-filters">{statuses.map((item) => <button key={item} className={status === item ? "selected" : ""} onClick={() => setStatus(item)}>{item === "All" ? t("allStatus") : statusName(item, language)}</button>)}</div>
        <select className="occasion-select" value={occasion} onChange={(event) => setOccasion(event.target.value)}><option value="All occasions">{t("allOccasions")}</option><option value="Event">{t("event")}</option><option value="Casual">{t("casual")}</option><option value="Dinner">{t("dinner")}</option><option value="Work">{t("work")}</option></select>
      </div>
      {filtered.length ? (
        <div className="outfit-grid stagger">
          {filtered.map((outfit) => {
            const previewItems = outfit.garmentIds
              .flatMap((id) => garments.find((garment) => garment.id === id) ?? [])
              .filter((garment) => ["Blazers", "Jackets", "Shirts", "Pants", "Shoes"].includes(garment.category))
              .slice(0, 4);
            const previewIds = new Set(previewItems.map((garment) => garment.id));
            const additionalItems = outfit.garmentIds
              .flatMap((id) => garments.find((garment) => garment.id === id) ?? [])
              .filter((garment) => !previewIds.has(garment.id));
            const optionalItems = outfit.optionalGarmentIds
              .flatMap((id) => garments.find((garment) => garment.id === id) ?? []);
            const additionalLabels = [
              ...additionalItems.map((garment) => garmentShortName(garment, language)),
              ...optionalItems.map((garment) => `${garmentShortName(garment, language)} (${t("optional").toLowerCase()})`),
            ];

            return (
            <article className="outfit-card large card" key={outfit.id}>
              <div className="outfit-preview media">
                {previewItems.map((garment) => (
                  <div key={garment.id} className="preview-item">
                    <GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />
                    <span className="preview-garment-name" title={garmentName(garment, language)}>{garmentShortName(garment, language)}</span>
                  </div>
                ))}
              </div>
              <div className="outfit-info">
                <div className="outfit-info-copy">
                  <strong>{outfitName(outfit, language)}</strong>
                  <span>{occasionName(outfit.occasion, language)} · {formalityName(outfit.formality, language)}</span>
                  {additionalLabels.length > 0 && <span className="outfit-extra-items"><strong>{t("alsoIncludes")}:</strong> {additionalLabels.join(" · ")}</span>}
                  <span className="outfit-socks"><strong>{t("recommendedSocks")}:</strong> {socksName(outfit, language)}</span>
                </div>
                <button className={`favorite-button fav ${isOutfitFavorite(outfit.id) ? "is-favorite" : ""}`} type="button" aria-label={isOutfitFavorite(outfit.id) ? t("removeFavorite") : t("addFavorite")} title={isOutfitFavorite(outfit.id) ? t("removeFavorite") : t("addFavorite")} aria-pressed={isOutfitFavorite(outfit.id)} onClick={() => toggleOutfitFavorite(outfit.id)}><Heart size={17} fill={isOutfitFavorite(outfit.id) ? "currentColor" : "none"} /></button>
              </div>
              <div className="outfit-actions">
                <span className={`status ${outfit.status.toLowerCase()}`}>{statusName(outfit.status, language)}</span>
                {outfit.status !== "Recommended" && <button type="button" onClick={() => toggleStatus(outfit)}>{outfit.status === "Active" ? t("markInactive") : t("markActive")}</button>}
                <button className="entity-action-button" type="button" aria-label={`${t("edit")}: ${outfitName(outfit, language)}`} title={t("edit")} onClick={() => openEdit(outfit)}><Pencil size={15} /></button>
                <button className="entity-action-button delete-action" type="button" aria-label={`${t("delete")}: ${outfitName(outfit, language)}`} title={t("delete")} onClick={() => setPendingDelete(outfit)}><Trash2 size={15} /></button>
                <button className="detail-toggle" aria-expanded={detailsId === outfit.id} aria-controls={`outfit-details-${outfit.id}`} onClick={() => setDetailsId(detailsId === outfit.id ? null : outfit.id)}>{detailsId === outfit.id ? t("hideOutfitDetails") : t("outfitDetails")} <ChevronDown size={15} /></button>
              </div>
              <div className="outfit-detail-panel" id={`outfit-details-${outfit.id}`} role="dialog" aria-label={`${t("outfitDetailTitle")}: ${outfitName(outfit, language)}`} hidden={detailsId !== outfit.id}>
                <div className="outfit-detail-header">
                  <div><span className="eyebrow">{t("outfitDetailTitle")}</span><strong>{outfitName(outfit, language)}</strong></div>
                  <button className="icon-button" aria-label={t("closeDetails")} onClick={() => setDetailsId(null)}><X size={17} /></button>
                </div>
                <strong className="outfit-items-heading">{t("selectedItems")}</strong>
                <ul>
                  {outfit.garmentIds.map((id) => {
                    const garment = garments.find((item) => item.id === id);
                    if (!garment) return null;
                    return <li key={id}><span className="color-swatch" style={{ backgroundColor: garment.tone }} />{itemTypeName(garment.itemType, language) ?? categoryName(garment.category, language)}: {garmentName(garment, language)} · {garmentColor(garment, language)}{garment.quantity > 1 ? ` · ×${garment.quantity}` : ""}</li>;
                  })}
                  {outfit.optionalGarmentIds.map((id) => {
                    const garment = garments.find((item) => item.id === id);
                    return garment ? <li key={id}><span className="color-swatch" style={{ backgroundColor: garment.tone }} />{t("optionalChain")}</li> : null;
                  })}
                </ul>
                <div className="outfit-detail-footer">
                  <p><strong>{t("recommendedSocks")}:</strong> {socksName(outfit, language)}</p>
                  <small>{outfitNote(outfit, language)}</small>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      ) : <div className="empty-state"><h3>{t("noCombinations")}</h3><p>{t("adjustCombinationSearch")}</p></div>}
      {editingOutfit && draft && (
        <div className="modal-backdrop" onMouseDown={closeEdit}>
          <section className="modal outfit-form-modal" role="dialog" aria-modal="true" aria-labelledby="outfit-form-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><p className="eyebrow">{t("combinations")}</p><h2 id="outfit-form-title">{t("editOutfit")}</h2></div>
              <button className="icon-button" type="button" onClick={closeEdit} aria-label={language === "es" ? "Cerrar" : "Close"}>×</button>
            </div>
            <form onSubmit={saveOutfit}>
              <div className="form-grid">
                <label className="span-two">{t("name")}<input autoFocus required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                <label>{t("occasion")}<select value={draft.occasion} onChange={(event) => setDraft({ ...draft, occasion: event.target.value })}><option value="Work">{t("work")}</option><option value="Event">{t("event")}</option><option value="Casual">{t("casual")}</option><option value="Dinner">{t("dinner")}</option></select></label>
                <label>{t("formality")}<select value={draft.formality} onChange={(event) => setDraft({ ...draft, formality: event.target.value as Outfit["formality"] })}><option value="Casual">{t("casual")}</option><option value="Smart casual">{t("smartCasual")}</option><option value="Formal">{t("formal")}</option></select></label>
                <label>{t("status")}<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as OutfitStatus })}>{outfitStatuses.map((item) => <option value={item} key={item}>{statusName(item, language)}</option>)}</select></label>
                <label>{t("recommendedSocks")}<input value={draft.socksRecommendation} onChange={(event) => setDraft({ ...draft, socksRecommendation: event.target.value })} /></label>
                <label className="span-two">{t("selectGarments")}<div className="garment-checkbox-list">{garments.map((garment) => (
                  <label className="garment-checkbox" key={garment.id}>
                    <input type="checkbox" checked={draft.garmentIds.includes(garment.id)} onChange={() => toggleGarment(garment.id)} />
                    <span>{itemTypeName(garment.itemType, language) ?? categoryName(garment.category, language)} · {garmentName(garment, language)} · {garmentColor(garment, language)}</span>
                  </label>
                ))}</div></label>
                <label className="span-two">{t("notes")}<textarea value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></label>
              </div>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button className="secondary-button" type="button" onClick={closeEdit}>{t("cancel")}</button><button className="primary-button" type="submit">{t("saveChanges")}</button></div>
            </form>
          </section>
        </div>
      )}
      {pendingDelete && <ConfirmDialog title={t("confirmDelete")} message={t("confirmDeleteOutfit")} confirmLabel={t("confirm")} cancelLabel={t("cancel")} onConfirm={confirmDeleteOutfit} onCancel={() => setPendingDelete(null)} />}
    </div>
  );
}
