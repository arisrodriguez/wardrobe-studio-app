"use client";

import { useState, type FormEvent } from "react";
import { Grid2X2, Heart, List, Pencil, Plus, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { type Garment, type GarmentCategory } from "../data/mock-wardrobe";
import { useLanguage } from "../components/LanguageContext";
import { useFavorites } from "../components/FavoritesContext";
import { useWardrobe } from "../components/WardrobeContext";
import ConfirmDialog from "../components/ConfirmDialog";
import GarmentIllustration from "../components/GarmentIllustration";
import { categoryName, garmentColor, garmentName, garmentNote, itemTypeCountLabel, itemTypeName, quantityLabel, translate } from "../data/translations";

const garmentCategories: GarmentCategory[] = ["Shirts", "Pants", "Blazers", "Jackets", "Shoes", "Belts", "Accessories"];
const categories = ["All", ...garmentCategories] as const;
type GarmentDraft = Pick<Garment, "name" | "category" | "color" | "tone"> & {
  quantity: string;
  brand: string;
  itemType: string;
  notes: string;
};

const emptyDraft: GarmentDraft = {
  name: "",
  category: "Shirts",
  color: "",
  tone: "#58624d",
  quantity: "1",
  brand: "",
  itemType: "",
  notes: "",
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export default function WardrobePage() {
  const { language } = useLanguage();
  const { isGarmentFavorite, toggleGarmentFavorite } = useFavorites();
  const { garments, addGarment, updateGarment, deleteGarment } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGarmentId, setEditingGarmentId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Garment | null>(null);
  const [draft, setDraft] = useState<GarmentDraft>(emptyDraft);
  const [formError, setFormError] = useState("");
  const search = normalize(query);
  const filtered = garments.filter((garment) =>
    (category === "All" || garment.category === category) &&
    [
      garmentName(garment, language),
      garment.name,
      garmentColor(garment, language),
      garment.color,
      categoryName(garment.category, language),
      garment.brand ?? "",
      garment.itemType ?? "",
      garment.notes ?? "",
    ].some((value) => normalize(value).includes(search))
  );
  const visibleUnits = filtered.reduce((total, garment) => total + garment.quantity, 0);

  const openAddForm = () => {
    setEditingGarmentId(null);
    setDraft(emptyDraft);
    setFormError("");
    setFormOpen(true);
  };

  const openEditForm = (garment: Garment) => {
    setEditingGarmentId(garment.id);
    setDraft({
      name: garment.name,
      category: garment.category,
      color: garment.color,
      tone: garment.tone,
      quantity: String(garment.quantity),
      brand: garment.brand ?? "",
      itemType: garment.itemType ?? "",
      notes: garment.notes ?? "",
    });
    setFormError("");
    setFormOpen(true);
  };

  const updateDraft = <K extends keyof GarmentDraft>(key: K, value: GarmentDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const saveGarment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const quantity = Number(draft.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setFormError(language === "es" ? "La cantidad debe ser un número entero mayor que cero." : "Quantity must be a positive whole number.");
      return;
    }

    const existing = editingGarmentId ? garments.find((garment) => garment.id === editingGarmentId) : undefined;
    const garmentData = {
      name: draft.name.trim(),
      category: draft.category,
      color: draft.color.trim(),
      tone: draft.tone,
      quantity,
      brand: draft.brand.trim() || undefined,
      itemType: draft.itemType.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      status: existing?.status ?? "Available" as const,
    };
    if (existing) updateGarment({ ...garmentData, id: existing.id });
    else addGarment(garmentData);
    setFormOpen(false);
    setEditingGarmentId(null);
  };

  const confirmDeleteGarment = () => {
    if (!pendingDelete) return;
    deleteGarment(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">{t("collection")}</p><h1>{t("wardrobeTitle")}</h1></div><button className="primary-button" type="button" onClick={openAddForm}><Plus size={17} /><span className="button-label-full">{t("addGarment")}</span><span className="button-label-short">{t("addGarmentShort")}</span></button></div>
      <div className="toolbar">
        <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchGarments")} /></label>
        <div className="category-filters">{categories.map((item) => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item === "All" ? t("all") : categoryName(item, language)}</button>)}</div>
        <div className="view-toggle"><button className={view === "grid" ? "selected" : ""} onClick={() => setView("grid")} aria-label={language === "es" ? "Vista de cuadrícula" : "Grid view"}><Grid2X2 size={16} /></button><button className={view === "list" ? "selected" : ""} onClick={() => setView("list")} aria-label={language === "es" ? "Vista de lista" : "List view"}><List size={17} /></button></div>
      </div>
      <p className="result-count">{quantityLabel(visibleUnits, language)} {t("inventoryCount")} · {itemTypeCountLabel(filtered.length, language)}</p>
      {filtered.length ? (
        <div className={`garment-grid stagger ${view === "list" ? "list-view" : ""}`}>
          {filtered.map((garment) => (
            <article className="garment-card card" key={garment.id}>
              <div className="garment-image media">
                <GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />
              </div>
              <div className="garment-info">
                <div className="garment-title-row">
                  <strong>{garmentName(garment, language)}</strong>
                  <div className="garment-card-actions">
                    <button className="favorite-button fav" type="button" aria-label={isGarmentFavorite(garment.id) ? t("removeFavorite") : t("addFavorite")} title={isGarmentFavorite(garment.id) ? t("removeFavorite") : t("addFavorite")} aria-pressed={isGarmentFavorite(garment.id)} onClick={() => toggleGarmentFavorite(garment.id)}><Heart size={17} fill={isGarmentFavorite(garment.id) ? "currentColor" : "none"} /></button>
                    <button className="entity-action-button" type="button" aria-label={`${t("edit")}: ${garmentName(garment, language)}`} title={t("edit")} onClick={() => openEditForm(garment)}><Pencil size={15} /></button>
                    <button className="entity-action-button delete-action" type="button" aria-label={`${t("delete")}: ${garmentName(garment, language)}`} title={t("delete")} onClick={() => setPendingDelete(garment)}><Trash2 size={15} /></button>
                  </div>
                </div>
                <span>{categoryName(garment.category, language)} · {garmentColor(garment, language)}</span>
                {garment.itemType && <span>{itemTypeName(garment.itemType, language)}</span>}
                {garment.brand && <span>{t("brand")}: {garment.brand}</span>}
                {garmentNote(garment, language) && <span className="garment-note">{garmentNote(garment, language)}</span>}
                <span className="availability">{quantityLabel(garment.quantity, language)} · {t("available")}</span>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="empty-state"><SlidersHorizontal size={24} /><h3>{t("noGarments")}</h3><p>{t("adjustSearch")}</p></div>}
      {formOpen && (
        <div className="modal-backdrop" onMouseDown={() => setFormOpen(false)}>
          <section className="modal garment-form-modal" role="dialog" aria-modal="true" aria-labelledby="garment-form-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><p className="eyebrow">{t("wardrobe")}</p><h2 id="garment-form-title">{editingGarmentId ? t("editGarment") : t("addGarment")}</h2></div>
              <button className="icon-button" type="button" onClick={() => setFormOpen(false)} aria-label={language === "es" ? "Cerrar" : "Close"}>×</button>
            </div>
            <form onSubmit={saveGarment}>
              <div className="form-grid">
                <label>{t("name")}<input autoFocus required value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} /></label>
                <label>{t("category")}<select value={draft.category} onChange={(event) => updateDraft("category", event.target.value as GarmentCategory)}>{garmentCategories.map((item) => <option value={item} key={item}>{categoryName(item, language)}</option>)}</select></label>
                <label>{t("color")}<input required value={draft.color} onChange={(event) => updateDraft("color", event.target.value)} /></label>
                <label>{t("illustrationColor")}<input className="color-input" type="color" value={draft.tone} onChange={(event) => updateDraft("tone", event.target.value)} /></label>
                <label>{t("quantity")}<input type="number" min="1" step="1" required value={draft.quantity} onChange={(event) => updateDraft("quantity", event.target.value)} /></label>
                <label>{t("brand")} ({t("optional").toLowerCase()})<input value={draft.brand} onChange={(event) => updateDraft("brand", event.target.value)} /></label>
                <label>{t("itemType")} ({t("optional").toLowerCase()})<input value={draft.itemType} onChange={(event) => updateDraft("itemType", event.target.value)} /></label>
                <label className="span-two">{t("notes")} ({t("optional").toLowerCase()})<textarea value={draft.notes} onChange={(event) => updateDraft("notes", event.target.value)} /></label>
              </div>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button className="secondary-button" type="button" onClick={() => setFormOpen(false)}>{t("cancel")}</button><button className="primary-button" type="submit">{t(editingGarmentId ? "saveChanges" : "saveGarment")}</button></div>
            </form>
          </section>
        </div>
      )}
      {pendingDelete && <ConfirmDialog title={t("confirmDelete")} message={t("confirmDeleteGarment")} confirmLabel={t("confirm")} cancelLabel={t("cancel")} onConfirm={confirmDeleteGarment} onCancel={() => setPendingDelete(null)} />}
    </div>
  );
}
