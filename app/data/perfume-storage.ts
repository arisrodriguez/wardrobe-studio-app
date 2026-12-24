export type PerfumeList = "owned" | "wishlist";

export const perfumeNoteLayers = ["top", "middle", "base"] as const;
export type PerfumeNoteLayer = (typeof perfumeNoteLayers)[number];
export type PerfumeNotes = Record<PerfumeNoteLayer, string[]>;

export function emptyPerfumeNotes(): PerfumeNotes {
  return { top: [], middle: [], base: [] };
}

export function clonePerfumeNotes(notes: PerfumeNotes): PerfumeNotes {
  return {
    top: [...notes.top],
    middle: [...notes.middle],
    base: [...notes.base],
  };
}

export function perfumeNoteIds(notes: PerfumeNotes): string[] {
  return perfumeNoteLayers.flatMap((layer) => notes[layer]);
}

export type CustomPerfumeNote = {
  id: string;
  label: string;
};

export type StoredPerfume = {
  id: string;
  name: string;
  brand: string;
  concentration: string;
  size: string;
  occasion: string;
  notes: PerfumeNotes;
  image: Blob | string | null;
  list: PerfumeList;
};

const databaseName = "wardrobe-studio-perfumes";
const objectStoreName = "perfumes";
const settingsStoreName = "settings";
const catalogSeedKey = "catalog-seeded";
const catalogSeedVersionKey = "catalog-seed-version";
const customNotesSettingsKey = "custom-perfume-notes";
const catalogSeedVersion = 10;
const catalogSeedUpdates: Record<number, string[]> = {
  2: ["rare-reef"],
  3: [
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
  4: ["rare-reef"],
};
const catalogSeedImageUpdates: Record<number, string[]> = {
  5: [
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
};
const catalogSeedNoteUpdates: Record<number, string[]> = {
  6: [
    "rare-reef",
    "club-de-nuit-intense-man",
    "ocean-breeze",
    "supremacy-not-only-intense",
    "hawas-ice",
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
  7: [
    "rare-reef",
    "club-de-nuit-intense-man",
    "ocean-breeze",
    "supremacy-not-only-intense",
    "hawas-ice",
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
  8: [
    "rare-reef",
    "club-de-nuit-intense-man",
    "ocean-breeze",
    "supremacy-not-only-intense",
    "hawas-ice",
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
};
const catalogSeedOccasionUpdates: Record<number, string[]> = {
  9: [
    "rare-reef",
    "club-de-nuit-intense-man",
    "ocean-breeze",
    "supremacy-not-only-intense",
    "hawas-ice",
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
  10: [
    "rare-reef",
    "club-de-nuit-intense-man",
    "ocean-breeze",
    "supremacy-not-only-intense",
    "hawas-ice",
    "odyssey-mega",
    "9-pm-night-out",
    "rome-extradose",
    "dunescape",
    "odyssey-aqua",
    "nautica-voyage",
    "eter-arabian-sky",
    "rayhaan-tiger",
    "club-de-nuit-iconic",
  ],
};
const legacyPerfumeOccasions = new Set([
  "Uso diario · Día",
  "Noche · Eventos formales",
  "Noche · Ocasiones formales",
  "Uso diario · Oficina · Noche",
  "Día · Oficina · Casual",
  "Noche · Ocasiones especiales",
  "Noche · Citas · Eventos",
  "Noche · Citas",
]);

function sortPerfumesBySeedOrder(perfumes: StoredPerfume[], seed: StoredPerfume[]): StoredPerfume[] {
  const seedOrder = new Map(seed.map((perfume, index) => [perfume.id, index]));

  return perfumes.sort((left, right) => {
    const leftOrder = seedOrder.get(left.id);
    const rightOrder = seedOrder.get(right.id);
    if (leftOrder !== undefined && rightOrder !== undefined) return leftOrder - rightOrder;
    if (leftOrder !== undefined) return -1;
    if (rightOrder !== undefined) return 1;
    return 0;
  });
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(databaseName, 2);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(objectStoreName)) {
        database.createObjectStore(objectStoreName, { keyPath: "id" });
      }
      if (!database.objectStoreNames.contains(settingsStoreName)) {
        database.createObjectStore(settingsStoreName);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open perfume storage."));
  });
}

function normalizePerfumeNotes(value: unknown): PerfumeNotes | null {
  if (Array.isArray(value)) {
    if (!value.every((note) => typeof note === "string")) return null;
    return { ...emptyPerfumeNotes(), top: [...value] };
  }
  if (typeof value !== "object" || value === null) return null;
  const notes = value as Record<string, unknown>;
  const normalized = emptyPerfumeNotes();
  for (const layer of perfumeNoteLayers) {
    const layerNotes = notes[layer];
    if (layerNotes === undefined) continue;
    if (!Array.isArray(layerNotes) || !layerNotes.every((note) => typeof note === "string")) return null;
    normalized[layer] = [...layerNotes];
  }
  return normalized;
}

function normalizeCustomPerfumeNotes(value: unknown): CustomPerfumeNote[] {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set<string>();
  const notes: CustomPerfumeNote[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || typeof record.label !== "string") continue;
    const id = record.id.trim();
    const label = record.label.trim().replace(/\s+/g, " ");
    if (!id || !label || seenIds.has(id)) continue;
    seenIds.add(id);
    notes.push({ id, label });
  }
  return notes;
}

function normalizePerfume(value: unknown): StoredPerfume | null {
  if (typeof value !== "object" || value === null) return null;
  const perfume = value as Record<string, unknown>;
  const validList = perfume.list === undefined || perfume.list === "owned" || perfume.list === "wishlist";
  const image = perfume.image;
  const notes = normalizePerfumeNotes(perfume.notes);
  const occasion = perfume.occasion;

  if (
    typeof perfume.id !== "string" ||
    typeof perfume.name !== "string" ||
    typeof perfume.brand !== "string" ||
    typeof perfume.concentration !== "string" ||
    typeof perfume.size !== "string" ||
    (occasion !== undefined && typeof occasion !== "string") ||
    !notes ||
    (image !== null && !(image instanceof Blob) && typeof image !== "string") ||
    !validList
  ) return null;

  return {
    id: perfume.id,
    name: perfume.name,
    brand: perfume.brand,
    concentration: perfume.concentration,
    size: perfume.size,
    occasion: typeof occasion === "string" ? occasion : "",
    notes,
    image,
    list: perfume.list === "wishlist" ? "wishlist" : "owned",
  };
}

export async function getSavedPerfumes(seed: StoredPerfume[]): Promise<StoredPerfume[]> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([objectStoreName, settingsStoreName], "readwrite");
    const perfumeStore = transaction.objectStore(objectStoreName);
    const settingsStore = transaction.objectStore(settingsStoreName);
    const recordsRequest = perfumeStore.getAll();
    const seedRequest = settingsStore.get(catalogSeedKey);
    const versionRequest = settingsStore.get(catalogSeedVersionKey);
    let records: StoredPerfume[] | null = null;
    let isSeeded: boolean | null = null;
    let storedCatalogVersion: number | null = null;
    let versionLoaded = false;
    let result: StoredPerfume[] | null = null;
    let failure: Error | null = null;

    const abort = (error: Error) => {
      failure = error;
      try {
        transaction.abort();
      } catch {
        reject(error);
      }
    };

    const seedCatalogIfNeeded = () => {
      if (records === null || isSeeded === null || !versionLoaded) return;
      const currentVersion = storedCatalogVersion ?? (isSeeded ? 1 : 0);
      let updatedRecords = records;
      const legacyRareReef = records.find((perfume) => perfume.id === "rare-reef-1");
      if (legacyRareReef) {
        const currentRareReef = records.find((perfume) => perfume.id === "rare-reef");
        perfumeStore.delete(legacyRareReef.id);
        if (currentRareReef) {
          updatedRecords = records.filter((perfume) => perfume.id !== legacyRareReef.id);
        } else {
          const seedRareReef = seed.find((perfume) => perfume.id === "rare-reef");
          const migratedRareReef: StoredPerfume = {
            ...legacyRareReef,
            id: "rare-reef",
            name: seedRareReef?.name ?? "Rare Reef",
            notes: seedRareReef?.notes ?? legacyRareReef.notes,
            occasion: legacyRareReef.occasion || seedRareReef?.occasion || "",
            list: "owned",
          };
          perfumeStore.put(migratedRareReef);
          updatedRecords = records.map((perfume) => perfume.id === legacyRareReef.id ? migratedRareReef : perfume);
        }
      }

      const seedRareReef = seed.find((perfume) => perfume.id === "rare-reef");
      const savedRareReef = updatedRecords.find((perfume) => perfume.id === "rare-reef");
      if (savedRareReef && seedRareReef && (currentVersion < catalogSeedVersion || legacyRareReef)) {
        const correctedRareReef: StoredPerfume = {
          ...savedRareReef,
          name: seedRareReef.name,
          notes: seedRareReef.notes,
          occasion: savedRareReef.occasion.trim() ? savedRareReef.occasion : seedRareReef.occasion,
          image: savedRareReef.image ?? seedRareReef.image,
          list: "owned",
        };
        perfumeStore.put(correctedRareReef);
        updatedRecords = updatedRecords.map((perfume) => perfume.id === savedRareReef.id ? correctedRareReef : perfume);
      }

      if (isSeeded) {
        const existingIds = new Set(updatedRecords.map((perfume) => perfume.id));
        const updates: StoredPerfume[] = [];
        for (let version = currentVersion + 1; version <= catalogSeedVersion; version += 1) {
          for (const id of catalogSeedUpdates[version] ?? []) {
            const perfume = seed.find((item) => item.id === id);
            if (perfume && !existingIds.has(id)) {
              perfumeStore.put(perfume);
              updates.push(perfume);
              existingIds.add(id);
            }
          }
        }
        if (currentVersion < catalogSeedVersion) settingsStore.put(catalogSeedVersion, catalogSeedVersionKey);
        const migratedRecords = [...updatedRecords, ...updates];
        for (let version = currentVersion + 1; version <= catalogSeedVersion; version += 1) {
          for (const id of catalogSeedImageUpdates[version] ?? []) {
            const existingIndex = migratedRecords.findIndex((perfume) => perfume.id === id);
            const seedPerfume = seed.find((perfume) => perfume.id === id);
            if (existingIndex < 0 || !seedPerfume?.image || migratedRecords[existingIndex].image !== null) continue;

            const updatedPerfume = { ...migratedRecords[existingIndex], image: seedPerfume.image };
            perfumeStore.put(updatedPerfume);
            migratedRecords[existingIndex] = updatedPerfume;
          }
        }
        for (let version = currentVersion + 1; version <= catalogSeedVersion; version += 1) {
          for (const id of catalogSeedNoteUpdates[version] ?? []) {
            const existingIndex = migratedRecords.findIndex((perfume) => perfume.id === id);
            const seedPerfume = seed.find((perfume) => perfume.id === id);
            if (existingIndex < 0 || !seedPerfume) continue;

            const existingPerfume = migratedRecords[existingIndex];
            if (JSON.stringify(existingPerfume.notes) === JSON.stringify(seedPerfume.notes)) continue;
            const updatedPerfume = { ...existingPerfume, notes: clonePerfumeNotes(seedPerfume.notes) };
            perfumeStore.put(updatedPerfume);
            migratedRecords[existingIndex] = updatedPerfume;
          }
        }
        for (let version = currentVersion + 1; version <= catalogSeedVersion; version += 1) {
          for (const id of catalogSeedOccasionUpdates[version] ?? []) {
            const existingIndex = migratedRecords.findIndex((perfume) => perfume.id === id);
            const seedPerfume = seed.find((perfume) => perfume.id === id);
            if (existingIndex < 0 || !seedPerfume) continue;

            const existingPerfume = migratedRecords[existingIndex];
            const canReplaceOccasion = version >= 10
              ? !existingPerfume.occasion.trim() || legacyPerfumeOccasions.has(existingPerfume.occasion)
              : !existingPerfume.occasion.trim();
            if (!canReplaceOccasion) continue;
            const updatedPerfume = { ...existingPerfume, occasion: seedPerfume.occasion };
            perfumeStore.put(updatedPerfume);
            migratedRecords[existingIndex] = updatedPerfume;
          }
        }
        result = migratedRecords;
        return;
      }

      const existingIds = new Set(updatedRecords.map((perfume) => perfume.id));
      const missing = seed.filter((perfume) => !existingIds.has(perfume.id));
      missing.forEach((perfume) => perfumeStore.put(perfume));
      settingsStore.put(true, catalogSeedKey);
      settingsStore.put(catalogSeedVersion, catalogSeedVersionKey);
      result = [...updatedRecords, ...missing];
    };

    recordsRequest.onsuccess = () => {
      const rawRecords: unknown = recordsRequest.result;
      if (!Array.isArray(rawRecords)) {
        abort(new Error("Saved perfume data has an unsupported format."));
        return;
      }
      const normalized: StoredPerfume[] = [];
      for (const rawRecord of rawRecords) {
        const perfume = normalizePerfume(rawRecord);
        if (!perfume) {
          abort(new Error("Saved perfume data has an unsupported format."));
          return;
        }
        normalized.push(perfume);
      }
      records = normalized;
      seedCatalogIfNeeded();
    };
    seedRequest.onsuccess = () => {
      isSeeded = seedRequest.result === true;
      seedCatalogIfNeeded();
    };
    versionRequest.onsuccess = () => {
      const version: unknown = versionRequest.result;
      if (version !== undefined && (typeof version !== "number" || !Number.isInteger(version) || version < 1)) {
        abort(new Error("Perfume catalog version has an unsupported format."));
        return;
      }
      storedCatalogVersion = typeof version === "number" ? version : null;
      versionLoaded = true;
      seedCatalogIfNeeded();
    };
    recordsRequest.onerror = () => abort(recordsRequest.error ?? new Error("Unable to read saved perfumes."));
    seedRequest.onerror = () => abort(seedRequest.error ?? new Error("Unable to read perfume storage settings."));
    versionRequest.onerror = () => abort(versionRequest.error ?? new Error("Unable to read perfume catalog version."));
    transaction.oncomplete = () => {
      database.close();
      if (failure) reject(failure);
      else if (result) resolve(sortPerfumesBySeedOrder(result, seed));
      else reject(new Error("Perfume storage initialization did not complete."));
    };
    transaction.onerror = () => {
      database.close();
      reject(failure ?? transaction.error ?? new Error("Unable to initialize perfume storage."));
    };
    transaction.onabort = () => {
      database.close();
      reject(failure ?? transaction.error ?? new Error("Perfume storage initialization was aborted."));
    };
  });
}

export async function getSavedCustomPerfumeNotes(): Promise<CustomPerfumeNote[]> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(settingsStoreName, "readonly");
    const request = transaction.objectStore(settingsStoreName).get(customNotesSettingsKey);
    let result: CustomPerfumeNote[] = [];
    let failure: Error | null = null;

    request.onsuccess = () => {
      result = normalizeCustomPerfumeNotes(request.result);
    };
    request.onerror = () => {
      failure = request.error ?? new Error("Unable to read saved custom perfume notes.");
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(result);
    };
    transaction.onerror = () => {
      database.close();
      reject(failure ?? transaction.error ?? new Error("Unable to read saved custom perfume notes."));
    };
    transaction.onabort = () => {
      database.close();
      reject(failure ?? transaction.error ?? new Error("Reading custom perfume notes was aborted."));
    };
  });
}

export async function saveCustomPerfumeNotes(notes: CustomPerfumeNote[]): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(settingsStoreName, "readwrite");
    transaction.objectStore(settingsStoreName).put(normalizeCustomPerfumeNotes(notes), customNotesSettingsKey);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Unable to save custom perfume notes."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Saving custom perfume notes was aborted."));
    };
  });
}

export async function savePerfume(perfume: StoredPerfume): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(objectStoreName, "readwrite");
    transaction.objectStore(objectStoreName).put(perfume);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Unable to save perfume."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Saving perfume was aborted."));
    };
  });
}

export async function deletePerfume(id: string): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(objectStoreName, "readwrite");
    transaction.objectStore(objectStoreName).delete(id);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Unable to delete perfume."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Deleting perfume was aborted."));
    };
  });
}
