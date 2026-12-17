"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Droplets, Heart, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useLanguage } from "../components/LanguageContext";
import { useFavorites } from "../components/FavoritesContext";
import ConfirmDialog from "../components/ConfirmDialog";
import { deletePerfume, getSavedPerfumes, savePerfume, type StoredPerfume } from "../data/perfume-storage";
import { commonConcentrations, commonPerfumeNotes, getSortedCommonPerfumeNotes, seededPerfumes, sortPerfumeNotes } from "../data/perfumes";
import { translate } from "../data/translations";

type TranslationKey = Parameters<typeof translate>[1];
type PerfumeCardData = StoredPerfume & { imageSrc: string | null };

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function matchesPerfume(perfume: StoredPerfume, query: string) {
  if (!query) return true;
  const searchValues = [
    perfume.name,
    perfume.brand,
    perfume.concentration,
    perfume.size,
    ...perfume.notes.flatMap((noteId) => {
      const note = commonPerfumeNotes.find((item) => item.id === noteId);
      return [noteId, note?.es ?? "", note?.en ?? ""];
    }),
  ];

  return searchValues.some((value) => normalizeSearch(value).includes(query));
}

function perfumeNoteLabel(noteId: string, language: "es" | "en") {
  return commonPerfumeNotes.find((note) => note.id === noteId)?.[language] ?? noteId;
}

function PerfumeCard({
  perfume,
  t,
  language,
  onEdit,
  onRemove,
  onToggleFavorite,
  isFavorite,
  badge,
  eagerImage = false,
}: {
  perfume: PerfumeCardData;
  t: (key: TranslationKey) => string;
  language: "es" | "en";
  onEdit: () => void;
  onRemove: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  badge?: string;
  eagerImage?: boolean;
}) {
  return (
    <article className="perfume-card">
      <div className="perfume-image">
        {perfume.imageSrc ? (
          <Image src={perfume.imageSrc} alt={perfume.name} fill sizes="(max-width: 700px) 100vw, (max-width: 980px) 50vw, 33vw" loading={eagerImage ? "eager" : "lazy"} unoptimized />
        ) : (
          <div className="perfume-image-placeholder" aria-label={t("noPerfumePhoto")}>
            <Droplets size={28} />
            <span>{t("noPerfumePhoto")}</span>
          </div>
        )}
        <button
          className={`favorite-button perfume-favorite-button ${isFavorite ? "is-favorite" : ""}`}
          type="button"
          aria-label={`${t(isFavorite ? "removeFavorite" : "addFavorite")}: ${perfume.name}`}
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
        >
          <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="perfume-info">
        <div className="perfume-title-row">
          <div>
            <h3>{perfume.name}</h3>
            {perfume.brand && <span className="perfume-brand">{perfume.brand}</span>}
          </div>
          {badge && <span className="perfume-badge">{badge}</span>}
          <div className="perfume-card-actions">
            <button className="entity-action-button" type="button" aria-label={`${t("edit")}: ${perfume.name}`} title={t("edit")} onClick={onEdit}>
              <Pencil size={15} />
            </button>
            <button className="entity-action-button delete-action" type="button" aria-label={`${t("removePerfume")}: ${perfume.name}`} title={t("removePerfume")} onClick={onRemove}>
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        <p className="perfume-meta">{[perfume.concentration, perfume.size].filter(Boolean).join(" · ")}</p>
        {perfume.notes.length > 0 && (
          <div className="perfume-tags" aria-label={t("perfumeNotes")}>
            {sortPerfumeNotes(perfume.notes, language).map((note) => <span className="perfume-tag" key={note}>{perfumeNoteLabel(note, language)}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

export default function PerfumesPage() {
  const { language } = useLanguage();
  const { isPerfumeFavorite, togglePerfumeFavorite, removePerfumeFavorite } = useFavorites();
  const t = (key: TranslationKey) => translate(language, key);
  const [perfumes, setPerfumes] = useState<PerfumeCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [persistenceError, setPersistenceError] = useState(false);
  const [editingPerfumeId, setEditingPerfumeId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PerfumeCardData | null>(null);
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [concentration, setConcentration] = useState("");
  const [customConcentration, setCustomConcentration] = useState("");
  const [size, setSize] = useState("");
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const imageInput = useRef<HTMLInputElement | null>(null);
  const selectedImageUrl = useRef<string | null>(null);
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;
    let active = true;
    void getSavedPerfumes(seededPerfumes).then((savedPerfumes) => {
      if (!active) return;
      setPerfumes(savedPerfumes.map((perfume) => {
        let imageSrc: string | null;
        if (typeof perfume.image === "string") {
          imageSrc = perfume.image;
        } else if (perfume.image instanceof Blob) {
          imageSrc = URL.createObjectURL(perfume.image);
          urls.add(imageSrc);
        } else {
          imageSrc = null;
        }
        return { ...perfume, imageSrc };
      }));
      setLoading(false);
    }).catch((error: unknown) => {
      console.error("Unable to load saved perfumes.", error);
      if (active) {
        setPersistenceError(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
      if (selectedImageUrl.current) URL.revokeObjectURL(selectedImageUrl.current);
    };
  }, []);

  const updateSelectedImage = (file: File | null) => {
    if (selectedImageUrl.current) URL.revokeObjectURL(selectedImageUrl.current);
    selectedImageUrl.current = file ? URL.createObjectURL(file) : null;
    const originalImage = editingPerfumeId ? perfumes.find((perfume) => perfume.id === editingPerfumeId)?.imageSrc ?? null : null;
    setImagePreviewUrl(selectedImageUrl.current ?? originalImage);
    setImage(file);
    setFormError("");
    if (!file && imageInput.current) imageInput.current.value = "";
  };

  const resetForm = () => {
    setName("");
    setBrand("");
    setConcentration("");
    setCustomConcentration("");
    setSize("");
    setSelectedNotes([]);
    if (selectedImageUrl.current) URL.revokeObjectURL(selectedImageUrl.current);
    selectedImageUrl.current = null;
    setImage(null);
    setImagePreviewUrl(null);
    if (imageInput.current) imageInput.current.value = "";
    setEditingPerfumeId(null);
    setFormError("");
  };

  const closeForm = () => {
    setFormOpen(false);
    resetForm();
  };

  const openAddForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (perfume: PerfumeCardData) => {
    if (selectedImageUrl.current) URL.revokeObjectURL(selectedImageUrl.current);
    selectedImageUrl.current = null;
    setEditingPerfumeId(perfume.id);
    setName(perfume.name);
    setBrand(perfume.brand);
    const knownConcentration = commonConcentrations.some((option) => option.value === perfume.concentration);
    setConcentration(knownConcentration ? perfume.concentration : "other");
    setCustomConcentration(knownConcentration ? "" : perfume.concentration);
    setSize(perfume.size);
    setSelectedNotes([...perfume.notes]);
    setImage(null);
    setImagePreviewUrl(perfume.imageSrc);
    setFormError("");
    if (imageInput.current) imageInput.current.value = "";
    setFormOpen(true);
  };

  const savePerfumeEntry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const existing = editingPerfumeId ? perfumes.find((perfume) => perfume.id === editingPerfumeId) : undefined;
    if (editingPerfumeId && !existing) {
      setFormError(t("perfumeStorageError"));
      return;
    }
    if (image && (!image.type.startsWith("image/") || image.size > 8 * 1024 * 1024)) {
      setFormError(t("invalidPerfumeImage"));
      return;
    }

    const perfume: StoredPerfume = {
      id: existing?.id ?? createId(),
      name: name.trim(),
      brand: brand.trim(),
      concentration: (concentration === "other" ? customConcentration : concentration).trim(),
      size: size.trim(),
      notes: selectedNotes,
      image: image ?? existing?.image ?? null,
      list: existing?.list ?? "owned",
    };

    setSaving(true);
    try {
      await savePerfume(perfume);
      const imageSrc = image
        ? selectedImageUrl.current ?? URL.createObjectURL(image)
        : existing?.imageSrc ?? null;
      if (image && selectedImageUrl.current) {
        objectUrls.current.add(selectedImageUrl.current);
        selectedImageUrl.current = null;
      }
      if (image && existing?.image instanceof Blob && existing.imageSrc) {
        URL.revokeObjectURL(existing.imageSrc);
        objectUrls.current.delete(existing.imageSrc);
      }
      const updatedPerfume = { ...perfume, imageSrc };
      setPerfumes((current) => existing
        ? current.map((item) => item.id === existing.id ? updatedPerfume : item)
        : [...current, updatedPerfume]);
      setPersistenceError(false);
      setFormOpen(false);
      resetForm();
    } catch (error) {
      console.error("Unable to save perfume.", error);
      setPersistenceError(true);
      setFormError(t("perfumeStorageError"));
    } finally {
      setSaving(false);
    }
  };

  const confirmDeletePerfume = async () => {
    if (!pendingDelete) return;
    try {
      await deletePerfume(pendingDelete.id);
      removePerfumeFavorite(pendingDelete.id);
      if (pendingDelete.image instanceof Blob && pendingDelete.imageSrc) {
        URL.revokeObjectURL(pendingDelete.imageSrc);
        objectUrls.current.delete(pendingDelete.imageSrc);
      }
      setPerfumes((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPersistenceError(false);
      setPendingDelete(null);
    } catch (error) {
      console.error("Unable to delete perfume.", error);
      setPersistenceError(true);
      setPendingDelete(null);
    }
  };

  const editingPerfume = perfumes.find((perfume) => perfume.id === editingPerfumeId);
  const normalizedQuery = normalizeSearch(query);
  const collection = perfumes.filter((perfume) => perfume.list === "owned" && matchesPerfume(perfume, normalizedQuery));
  const desiredPerfumes = perfumes.filter((perfume) => perfume.list === "wishlist" && matchesPerfume(perfume, normalizedQuery));

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{t("perfumes")}</p><h1>{t("perfumeCollectionTitle")}</h1></div>
        <button className="primary-button" type="button" disabled={loading} onClick={openAddForm}>
          <Plus size={17} />{t("addPerfume")}
        </button>
      </div>
      {persistenceError && <p className="persistence-warning" role="alert">{t("perfumeStorageError")}</p>}
      <div className="toolbar perfume-search-toolbar" role="search" aria-label={t("searchPerfumes")}>
        <label className="search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label={t("searchPerfumes")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPerfumes")}
          />
        </label>
      </div>

      <section className="content-section perfume-section">
        <div className="section-heading">
          <div className="perfume-heading-title"><h2>{t("myPerfumes")}</h2><span className="perfume-count-badge" aria-label={`${collection.length} ${t("perfumeCount")}`}>{collection.length}</span></div>
        </div>
        {loading ? (
          <p className="perfume-loading" role="status">{t("loadingPerfumes")}</p>
        ) : collection.length ? (
          <div className="perfume-grid">
            {collection.map((perfume) => (
              <PerfumeCard
                key={perfume.id}
                perfume={perfume}
                t={t}
                language={language}
                isFavorite={isPerfumeFavorite(perfume.id)}
                onEdit={() => openEditForm(perfume)}
                onRemove={() => setPendingDelete(perfume)}
                onToggleFavorite={() => togglePerfumeFavorite(perfume.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state"><Droplets size={24} /><h3>{normalizedQuery ? t("noPerfumeMatches") : t("noPerfumes")}</h3><p>{normalizedQuery ? t("adjustPerfumeSearch") : t("noPerfumesDescription")}</p></div>
        )}
      </section>

      <section className="content-section perfume-section">
        <div className="section-heading">
          <div className="perfume-heading-title"><h2>{t("wishlist")}</h2><span className="perfume-count-badge" aria-label={`${desiredPerfumes.length} ${t("perfumeCount")}`}>{desiredPerfumes.length}</span></div>
        </div>
        {loading ? (
          <p className="perfume-loading" role="status">{t("loadingPerfumes")}</p>
        ) : desiredPerfumes.length ? (
          <div className="perfume-grid">
            {desiredPerfumes.map((perfume, index) => (
              <PerfumeCard
                key={perfume.id}
                perfume={perfume}
                t={t}
                language={language}
                isFavorite={isPerfumeFavorite(perfume.id)}
                onEdit={() => openEditForm(perfume)}
                onRemove={() => setPendingDelete(perfume)}
                onToggleFavorite={() => togglePerfumeFavorite(perfume.id)}
                badge={t("desired")}
                eagerImage={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state"><Droplets size={24} /><h3>{normalizedQuery ? t("noPerfumeMatches") : t("wishlistEmpty")}</h3><p>{normalizedQuery ? t("adjustPerfumeSearch") : t("wishlistEmptyDescription")}</p></div>
        )}
      </section>

      {formOpen && (
        <div className="modal-backdrop" onMouseDown={closeForm}>
          <section className="modal perfume-form-modal" role="dialog" aria-modal="true" aria-labelledby="perfume-form-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div><p className="eyebrow">{t("myPerfumes")}</p><h2 id="perfume-form-title">{t(editingPerfume ? "editPerfume" : "addPerfume")}</h2></div>
              <button className="icon-button" type="button" onClick={closeForm} aria-label={language === "es" ? "Cerrar" : "Close"}>×</button>
            </div>
            <form onSubmit={(event) => { void savePerfumeEntry(event); }}>
              <div className="form-grid">
                <label>{t("perfumeName")}<input autoFocus required placeholder={t("perfumeNamePlaceholder")} value={name} onChange={(event) => setName(event.target.value)} /></label>
                <label>{t("brand")}<input placeholder={t("brandPlaceholder")} value={brand} onChange={(event) => setBrand(event.target.value)} /></label>
                <label>{t("concentration")}
                  <select required value={concentration} onChange={(event) => setConcentration(event.target.value)}>
                    <option value="">{t("chooseConcentration")}</option>
                    {commonConcentrations.map((option) => <option key={option.value} value={option.value}>{option[language]}</option>)}
                    <option value="other">{t("otherConcentration")}</option>
                  </select>
                </label>
                {concentration === "other" && (
                  <label>{t("customConcentration")}<input required placeholder={t("customConcentrationPlaceholder")} value={customConcentration} onChange={(event) => setCustomConcentration(event.target.value)} /></label>
                )}
                <label>{t("size")}<input placeholder={t("sizePlaceholder")} value={size} onChange={(event) => setSize(event.target.value)} /></label>
                <div className={`span-two perfume-upload-field ${imagePreviewUrl ? "has-image" : ""}`}>
                  <span className="perfume-upload-icon">
                    {imagePreviewUrl ? (
                      <Image src={imagePreviewUrl} alt="" fill sizes="42px" unoptimized />
                    ) : <Upload size={19} />}
                  </span>
                  <label className="perfume-upload-copy" htmlFor="perfume-image-input">
                    <strong>{t("perfumeImage")}</strong>
                    <span>{image?.name ?? t(editingPerfume ? "currentPerfumeImage" : "choosePerfumeImage")}</span>
                    <small>{t(imagePreviewUrl ? "imageReplaceHint" : "imageUploadHint")}</small>
                  </label>
                  <input
                    ref={imageInput}
                    id="perfume-image-input"
                    className="perfume-upload-input"
                    type="file"
                    accept="image/*"
                    onChange={(event) => updateSelectedImage(event.target.files?.[0] ?? null)}
                  />
                  {image && (
                    <button
                      className="perfume-upload-remove"
                      type="button"
                      aria-label={t("removeImage")}
                      title={t("removeImage")}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        updateSelectedImage(null);
                      }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                <fieldset className="span-two perfume-note-picker">
                  <legend>{t("perfumeNotes")}</legend>
                  <p className="perfume-note-help">{t("perfumeNotesHint")}</p>
                  <div className="perfume-note-options">
                    {getSortedCommonPerfumeNotes(language).map((note) => (
                      <label className="perfume-note-option" key={note.id}>
                        <input
                          type="checkbox"
                          checked={selectedNotes.includes(note.id)}
                          onChange={(event) => setSelectedNotes((current) => event.target.checked
                            ? [...current, note.id]
                            : current.filter((selected) => selected !== note.id))}
                        />
                        <span>{note[language]}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
              {selectedNotes.length > 0 && (
                <div className="perfume-tags perfume-form-tags" aria-label={t("perfumeNotes")}>
                  {sortPerfumeNotes(selectedNotes, language).map((note) => <span className="perfume-tag" key={note}>{perfumeNoteLabel(note, language)}</span>)}
                </div>
              )}
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions">
                <button className="secondary-button" type="button" onClick={closeForm}>{t("cancel")}</button>
                <button className="primary-button" type="submit" disabled={saving}>{t(editingPerfume ? "updatePerfume" : "savePerfume")}</button>
              </div>
            </form>
          </section>
        </div>
      )}
      {pendingDelete && (
        <ConfirmDialog
          title={t("confirmDelete")}
          message={t("confirmDeletePerfume")}
          confirmLabel={t("confirm")}
          cancelLabel={t("cancel")}
          onConfirm={() => { void confirmDeletePerfume(); }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
