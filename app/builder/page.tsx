"use client";

import { useState } from "react";
import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { type Garment, type GarmentCategory } from "../data/mock-wardrobe";
import { useLanguage } from "../components/LanguageContext";
import { useWardrobe } from "../components/WardrobeContext";
import { categoryName, garmentColor, garmentName, itemTypeName, translate } from "../data/translations";
import GarmentIllustration from "../components/GarmentIllustration";

const selectors: { key: string; label: "shirt" | "trousers" | "outerwear" | "shoes" | "belt" | "watch" | "chain" | "bracelet" | "rings"; categories: GarmentCategory[]; itemType?: string; optional?: boolean }[] = [
  { key: "shirt", label: "shirt", categories: ["Shirts"] },
  { key: "trousers", label: "trousers", categories: ["Pants"] },
  { key: "outerwear", label: "outerwear", categories: ["Blazers", "Jackets"], optional: true },
  { key: "shoes", label: "shoes", categories: ["Shoes"] },
  { key: "belt", label: "belt", categories: ["Belts"] },
  { key: "watch", label: "watch", categories: ["Accessories"], itemType: "Watch" },
  { key: "bracelet", label: "bracelet", categories: ["Accessories"], itemType: "Bracelet", optional: true },
  { key: "chain", label: "chain", categories: ["Accessories"], itemType: "Chain", optional: true },
  { key: "rings", label: "rings", categories: ["Accessories"], itemType: "Rings", optional: true },
];

export default function BuilderPage() {
  const { language } = useLanguage();
  const { garments } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const [selected, setSelected] = useState<Record<string, string>>({
    shirt: "shirt-white",
    trousers: "pants-navy",
    outerwear: "blazer-black-zara",
    shoes: "shoes-mr-jones-black",
    belt: "belt-black",
    watch: "watch-apple",
    bracelet: "bracelet-gray-silver",
    chain: "",
    rings: "rings-silver",
  });
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState("");
  const choose = (key: string, id: string) => setSelected((current) => ({ ...current, [key]: id }));
  const getOptions = (selector: (typeof selectors)[number]) =>
    garments.filter((garment) => selector.categories.includes(garment.category) && (!selector.itemType || garment.itemType === selector.itemType));
  const selectedItems = selectors
    .map((item) => garments.find((garment) => garment.id === selected[item.key]))
    .filter((garment): garment is Garment => Boolean(garment));

  return (
    <div className="page builder-page">
      <div className="page-heading"><div><p className="eyebrow">{t("create")}</p><h1>{t("builderTitle")}</h1></div><button className="secondary-button" onClick={() => { setSaved(false); setName(""); }}><RotateCcw size={16} />{t("reset")}</button></div>
      <div className="builder-layout">
        <section className="builder-preview">
          <div className="preview-heading"><div><span className="eyebrow">{t("livePreview")}</span><h2>{name || t("untitledOutfit")}</h2></div><span className="draft-label">{t("draft")}</span></div>
          <div className="flat-lay">
            {selectedItems.map((garment) => (
              <div className={`flat-item piece flat-${garment.category.toLowerCase()}`} key={garment.id}>
                <GarmentIllustration category={garment.category} tone={garment.tone} name={garmentName(garment, language)} itemType={garment.itemType} />
                <strong>{itemTypeName(garment.itemType, language) ?? categoryName(garment.category, language)}</strong>
                <small>{garmentName(garment, language)}</small>
                <small><span className="color-swatch" style={{ backgroundColor: garment.tone }} />{garmentColor(garment, language)}{garment.quantity > 1 ? ` · ×${garment.quantity}` : ""}</small>
              </div>
            ))}
          </div>
        </section>
        <aside className="builder-panel">
          <h2>{t("pieces")}</h2>
          {selectors.map((selector) => {
            const options = getOptions(selector);
            return (
              <label className="piece-select" key={selector.key}>
                <span>{t(selector.label)}</span>
                {selected[selector.key] && <span className="piece-swatch" style={{ backgroundColor: options.find((garment) => garment.id === selected[selector.key])?.tone }} aria-label={t("colorLabel")} />}
                <select value={selected[selector.key]} onChange={(event) => choose(selector.key, event.target.value)}>
                  {selector.optional && <option value="">{t("chooseGarment")}</option>}
                  {options.map((garment) => <option value={garment.id} key={garment.id}>{garmentName(garment, language)} · {garmentColor(garment, language)}</option>)}
                </select>
                <ChevronDown size={15} />
              </label>
            );
          })}
          <div className="builder-details">
            <label>{t("name")}<input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("untitledOutfit")} /></label>
            <label>{t("occasion")}<select defaultValue="Casual"><option value="Casual">{t("casual")}</option><option value="Work">{t("work")}</option><option value="Dinner">{t("dinner")}</option><option value="Event">{t("event")}</option></select></label>
            <label>{t("formality")}<select defaultValue="Smart casual"><option value="Casual">{t("casual")}</option><option value="Smart casual">{t("smartCasual")}</option><option value="Formal">{t("formal")}</option></select></label>
          </div>
          <button className="primary-button save-button" onClick={() => setSaved(true)}><Check size={17} />{t("saveOutfit")}</button>
          {saved && <div className="toast">{t("savedSession")}</div>}
        </aside>
      </div>
    </div>
  );
}
