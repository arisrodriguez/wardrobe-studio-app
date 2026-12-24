import { perfumeOccasionLabel } from "../data/perfumes";
import { translate, type Language } from "../data/translations";

export default function PerfumeOccasion({
  occasion,
  language,
}: {
  occasion: string;
  language: Language;
}) {
  const value = perfumeOccasionLabel(occasion, language).trim();
  if (!value) return null;

  return (
    <p className="perfume-occasion">
      <span className="perfume-occasion-label">{translate(language, "occasion")}</span>
      <span>{value}</span>
    </p>
  );
}
