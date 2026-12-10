import type { CSSProperties } from "react";
import type { GarmentCategory } from "../data/mock-wardrobe";

const silhouettes: Record<GarmentCategory, string> = {
  Shirts: "M38 16 48 12h24l10 4 18 9 13 43-14 6-13-24v57H34V50L21 74 7 68l13-43z",
  Pants: "M25 14h70l-5 95H58l-5-51-5 51H20z",
  Blazers: "M37 17 48 12h24l11 5 18 11 15 37-14 6-12-22v58H31V49L19 71 5 65l15-37z",
  Jackets: "M36 17 48 11h24l12 6 19 12 13 34-14 8-14-22v58H32V49L18 71 4 63l13-34z",
  Shoes: "M13 68c14 0 23-8 29-19l12 5c7 15 20 21 42 23 9 1 13 7 12 16H13c-8 0-10-10 0-25z",
  Belts: "M10 43h70v19H10z M80 39h24v27H80z M88 45v15",
  Accessories: "M60 14a38 38 0 1 0 0 76 38 38 0 0 0 0-76zm0 10v18m0 20v18m-38-28h18m40 0h18",
};

export default function GarmentIllustration({ category, tone, name, itemType }: { category: GarmentCategory; tone: string; name: string; itemType?: string }) {
  const style = { "--illustration-tone": tone } as CSSProperties;
  return (
    <svg className="garment-illustration" viewBox="0 0 120 120" role="img" aria-label={name} style={style}>
      {category === "Accessories" ? (
        <g strokeLinejoin="round">
          {itemType === "Watch" && (
            <>
              <path d="M48 9h24l5 30H43zm-5 72h34l-5 30H48z" fill="var(--illustration-tone)" stroke="rgba(45,48,42,.55)" strokeWidth="2" />
              <rect x="37" y="36" width="46" height="49" rx="12" fill="var(--illustration-tone)" stroke="rgba(45,48,42,.65)" strokeWidth="3" />
              <rect x="44" y="43" width="32" height="35" rx="7" fill="#394143" />
              <circle cx="60" cy="60" r="7" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2" />
              <path d="M60 55v5l4 3" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2" />
            </>
          )}
          {itemType === "Chain" && (
            <>
              <path d="M28 15c1 31 11 59 32 76 21-17 31-45 32-76" fill="none" stroke="var(--illustration-tone)" strokeWidth="5" strokeDasharray="2 3" strokeLinecap="round" />
              <path d="M60 88v8m0 0-7 8 7 8 7-8z" fill="none" stroke="var(--illustration-tone)" strokeWidth="3" strokeLinejoin="round" />
            </>
          )}
          {itemType === "Bracelet" && (
            <>
              <circle cx="60" cy="60" r="34" fill="none" stroke="var(--illustration-tone)" strokeWidth="11" />
              <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeDasharray="1 9" />
            </>
          )}
          {itemType === "Rings" && (
            <>
              <ellipse cx="37" cy="61" rx="13" ry="23" fill="none" stroke="var(--illustration-tone)" strokeWidth="8" />
              <ellipse cx="83" cy="61" rx="13" ry="23" fill="none" stroke="var(--illustration-tone)" strokeWidth="8" />
              <path d="M27 48c3-6 8-9 13-9m35 9c3-6 8-9 13-9" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2" />
            </>
          )}
          {!["Watch", "Chain", "Bracelet", "Rings"].includes(itemType ?? "") && (
            <path d={silhouettes.Accessories} fill="none" stroke="var(--illustration-tone)" strokeWidth="5" />
          )}
        </g>
      ) : (
        <>
          <path d={silhouettes[category]} fill="var(--illustration-tone)" stroke="rgba(45,48,42,.48)" strokeWidth="2" strokeLinejoin="round" />
          {category === "Shirts" && (
            <>
              <path d="M46 14 60 29 74 14M60 29v76M9 65l12 5m78 0 12-5" fill="none" stroke="rgba(255,255,255,.72)" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="63" cy="41" r="1.5" fill="rgba(255,255,255,.82)" />
              <circle cx="63" cy="53" r="1.5" fill="rgba(255,255,255,.82)" />
              <circle cx="63" cy="65" r="1.5" fill="rgba(255,255,255,.82)" />
            </>
          )}
          {category === "Blazers" && (
            <>
              <path d="m43 14 17 19-10 12 10 9 10-9-10-12 17-19M60 54v50M26 31l-7 31m75-31 7 31M7 62l13 6m80 0 13-6M37 72h15l2 5H37zm31 0h15l-2 5H68z" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="64" cy="65" r="2" fill="#d9d3c7" />
              <circle cx="64" cy="80" r="2" fill="#d9d3c7" />
            </>
          )}
          {category === "Jackets" && (
            <>
              <path d="M47 14 50 27l10 8 10-8 3-13M60 35v69M25 31l-8 30m78-30 8 30M6 60l13 7m82 0 13-7M38 72h14m-14 0v8m44-8H68m14 0v8" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="63" cy="44" r="1.5" fill="#d9d3c7" />
              <circle cx="63" cy="56" r="1.5" fill="#d9d3c7" />
              <circle cx="63" cy="68" r="1.5" fill="#d9d3c7" />
            </>
          )}
          {category === "Pants" && <path d="M25 59h28m7 0h30" fill="none" stroke="rgba(255,255,255,.38)" strokeWidth="2" />}
        </>
      )}
    </svg>
  );
}
