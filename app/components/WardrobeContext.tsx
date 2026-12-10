"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { garments as initialGarments, outfits as initialOutfits, type Garment, type Outfit } from "../data/mock-wardrobe";

const storageKey = "wardrobe-studio-data-v1";

type StoredWardrobe = {
  version: 1;
  garments: Garment[];
  outfits: Outfit[];
};

type WardrobeContextValue = {
  garments: Garment[];
  outfits: Outfit[];
  persistenceError: boolean;
  addGarment: (garment: Omit<Garment, "id">) => void;
  updateGarment: (garment: Garment) => void;
  deleteGarment: (id: string) => void;
  updateOutfit: (outfit: Outfit) => void;
  deleteOutfit: (id: string) => void;
};

const WardrobeContext = createContext<WardrobeContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isGarment(value: unknown): value is Garment {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" &&
    typeof value.name === "string" &&
    ["Shirts", "Pants", "Blazers", "Jackets", "Shoes", "Belts", "Accessories"].includes(String(value.category)) &&
    typeof value.color === "string" &&
    typeof value.tone === "string" &&
    typeof value.quantity === "number" &&
    (value.brand === undefined || typeof value.brand === "string") &&
    (value.itemType === undefined || typeof value.itemType === "string") &&
    (value.notes === undefined || typeof value.notes === "string") &&
    (value.status === "Available" || value.status === "Archived");
}

function isOutfit(value: unknown): value is Outfit {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.occasion === "string" &&
    (value.formality === "Casual" || value.formality === "Smart casual" || value.formality === "Formal") &&
    ["Active", "Inactive", "Draft", "Recommended"].includes(String(value.status)) &&
    typeof value.favorite === "boolean" &&
    isStringArray(value.garmentIds) &&
    isStringArray(value.optionalGarmentIds) &&
    typeof value.socksRecommendation === "string" &&
    typeof value.notes === "string";
}

function isStoredWardrobe(value: unknown): value is StoredWardrobe {
  return isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.garments) && value.garments.every(isGarment) &&
    Array.isArray(value.outfits) && value.outfits.every(isOutfit);
}

function createId(prefix: string) {
  const suffix = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${suffix}`;
}

export function WardrobeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    garments: initialGarments,
    outfits: initialOutfits,
    persistenceError: false,
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isStoredWardrobe(parsed)) {
          throw new Error("Saved wardrobe data has an unsupported format.");
        }
        // Loading browser storage after hydration keeps the server and initial client render identical.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState((current) => ({ ...current, garments: parsed.garments, outfits: parsed.outfits }));
      }
    } catch (error) {
      console.error("Unable to load saved wardrobe data.", error);
      setState((current) => ({ ...current, persistenceError: true }));
    }
  }, []);

  const commit = (garments: Garment[], outfits: Outfit[]) => {
    setState((current) => ({ ...current, garments, outfits }));
    try {
      const saved: StoredWardrobe = { version: 1, garments, outfits };
      window.localStorage.setItem(storageKey, JSON.stringify(saved));
      setState((current) => ({ ...current, persistenceError: false }));
    } catch (error) {
      console.error("Unable to save wardrobe changes.", error);
      setState((current) => ({ ...current, persistenceError: true }));
    }
  };

  const value: WardrobeContextValue = {
    garments: state.garments,
    outfits: state.outfits,
    persistenceError: state.persistenceError,
    addGarment: (garment) => commit([...state.garments, { ...garment, id: createId("garment") }], state.outfits),
    updateGarment: (updated) => commit(state.garments.map((garment) => garment.id === updated.id ? updated : garment), state.outfits),
    deleteGarment: (id) => {
      commit(state.garments.filter((garment) => garment.id !== id), state.outfits.map((outfit) => ({
        ...outfit,
        garmentIds: outfit.garmentIds.filter((garmentId) => garmentId !== id),
        optionalGarmentIds: outfit.optionalGarmentIds.filter((garmentId) => garmentId !== id),
      })));
    },
    updateOutfit: (updated) => commit(state.garments, state.outfits.map((outfit) => outfit.id === updated.id ? updated : outfit)),
    deleteOutfit: (id) => commit(state.garments, state.outfits.filter((outfit) => outfit.id !== id)),
  };

  return <WardrobeContext.Provider value={value}>{children}</WardrobeContext.Provider>;
}

export function useWardrobe() {
  const context = useContext(WardrobeContext);
  if (!context) throw new Error("useWardrobe must be used within WardrobeProvider");
  return context;
}
