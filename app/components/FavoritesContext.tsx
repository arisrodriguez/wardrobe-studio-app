"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { allCombinations } from "../data/all-combinations";
import { useWardrobe } from "./WardrobeContext";

type FavoritesContextValue = {
  garmentIds: string[];
  outfitIds: string[];
  perfumeIds: string[];
  isGarmentFavorite: (id: string) => boolean;
  isOutfitFavorite: (id: string) => boolean;
  isPerfumeFavorite: (id: string) => boolean;
  toggleGarmentFavorite: (id: string) => void;
  toggleOutfitFavorite: (id: string) => void;
  togglePerfumeFavorite: (id: string) => void;
  removePerfumeFavorite: (id: string) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);
const allCombinationIds = new Set(allCombinations.map((outfit) => outfit.id));

function toggleId(current: string[], id: string) {
  return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { garments, outfits } = useWardrobe();
  const [garmentIds, setGarmentIds] = useState<string[]>([]);
  const [outfitIds, setOutfitIds] = useState<string[]>([]);
  const [perfumeIds, setPerfumeIds] = useState<string[]>([]);

  const availableGarmentIds = garmentIds.filter((id) => garments.some((garment) => garment.id === id));
  const availableOutfitIds = outfitIds.filter((id) => allCombinationIds.has(id) || outfits.some((outfit) => outfit.id === id));

  const value: FavoritesContextValue = {
    garmentIds: availableGarmentIds,
    outfitIds: availableOutfitIds,
    perfumeIds,
    isGarmentFavorite: (id) => availableGarmentIds.includes(id),
    isOutfitFavorite: (id) => availableOutfitIds.includes(id),
    isPerfumeFavorite: (id) => perfumeIds.includes(id),
    toggleGarmentFavorite: (id) => setGarmentIds((current) => toggleId(current, id)),
    toggleOutfitFavorite: (id) => setOutfitIds((current) => toggleId(current, id)),
    togglePerfumeFavorite: (id) => setPerfumeIds((current) => toggleId(current, id)),
    removePerfumeFavorite: (id) => setPerfumeIds((current) => current.filter((item) => item !== id)),
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}
