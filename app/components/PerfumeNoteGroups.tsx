import { perfumeNoteLayers, type CustomPerfumeNote, type PerfumeNotes } from "../data/perfume-storage";
import { perfumeNoteLabel, sortPerfumeNotes } from "../data/perfumes";
import { translate, type Language } from "../data/translations";

const layerKeys = {
  top: "noteTop",
  middle: "noteMiddle",
  base: "noteBase",
} as const;

export default function PerfumeNoteGroups({
  notes,
  language,
  customNotes = [],
  className = "",
}: {
  notes: PerfumeNotes;
  language: Language;
  customNotes?: readonly CustomPerfumeNote[];
  className?: string;
}) {
  const layers = perfumeNoteLayers.filter((layer) => notes[layer].length > 0);
  if (layers.length === 0) return null;

  return (
    <div className={`perfume-note-groups ${className}`.trim()} aria-label={translate(language, "perfumeNotes")}>
      {layers.map((layer) => (
        <div className={`perfume-note-group notes-${layer}`} key={layer}>
          <span className="perfume-note-layer"><span className="perfume-note-layer-label">{translate(language, layerKeys[layer])}</span></span>
          <div className="perfume-tags">
            {sortPerfumeNotes(notes[layer], language, customNotes).map((note) => (
              <span className="perfume-tag" key={note}>{perfumeNoteLabel(note, language, customNotes)}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
