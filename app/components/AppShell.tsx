"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid2X2, Shirt, Layers3, WandSparkles, Menu, Heart, UserRound, LogOut, Droplets } from "lucide-react";
import { useState } from "react";
import { LanguageProvider, useLanguage } from "./LanguageContext";
import { FavoritesProvider } from "./FavoritesContext";
import { useWardrobe, WardrobeProvider } from "./WardrobeContext";
import { translate } from "../data/translations";

const navItems = [
  { href: "/", label: "overview", icon: Grid2X2 },
  { href: "/wardrobe", label: "wardrobe", icon: Shirt },
  { href: "/perfumes", label: "perfumes", icon: Droplets },
  { href: "/outfits", label: "outfits", icon: Layers3 },
  { href: "/builder", label: "builder", icon: WandSparkles },
  { href: "/favorites", label: "favorites", icon: Heart },
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  return <LanguageProvider><WardrobeProvider><FavoritesProvider><AppShellContent>{children}</AppShellContent></FavoritesProvider></WardrobeProvider></LanguageProvider>;
}

function AppShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const { persistenceError } = useWardrobe();
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const activeSection = navItems.find((item) => item.href === (pathname === "/all-combinations" ? "/outfits" : pathname));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">W</div>
          <span>Wardrobe Studio</span>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href === "/outfits" && pathname === "/all-combinations");
            return (
              <Link key={item.href} href={item.href} className={`nav-item ${active ? "active" : ""}`} onClick={() => setOpen(false)}>
                <Icon size={18} strokeWidth={1.8} />
              <span>{t(item.label)}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">MS</div>
          <div><strong>Wardrobe Studio</strong><span>{t("privateWardrobe")}</span></div>
        </div>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label={language === "es" ? "Cerrar navegación" : "Close navigation"} onClick={() => setOpen(false)} />}
      <main className="main-content">
        <header className="desktop-header">
          <span>{activeSection ? t(activeSection.label) : t("overview")}</span>
          <div className="header-controls">
            <LanguagePicker language={language} setLanguage={setLanguage} />
            <UserMenu language={language} />
          </div>
        </header>
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setOpen(true)} aria-label={language === "es" ? "Abrir navegación" : "Open navigation"}><Menu size={20} /></button>
          <strong>Wardrobe Studio</strong>
          <div className="header-controls">
            <LanguagePicker language={language} setLanguage={setLanguage} compact />
            <UserMenu language={language} />
          </div>
        </header>
        {persistenceError && <p className="persistence-warning" role="status">{t("persistenceWarning")}</p>}
        {children}
      </main>
    </div>
  );
}

function LanguagePicker({ language, setLanguage, compact = false }: { language: "es" | "en"; setLanguage: (language: "es" | "en") => void; compact?: boolean }) {
  return (
    <div className={`language-picker ${compact ? "compact" : ""}`} role="group" aria-label={language === "es" ? "Idioma" : "Language"}>
      {!compact && <span>{language === "es" ? "Idioma" : "Language"}</span>}
      <button type="button" className={language === "es" ? "selected" : ""} onClick={() => setLanguage("es")} aria-pressed={language === "es"}>ES</button>
      <button type="button" className={language === "en" ? "selected" : ""} onClick={() => setLanguage("en")} aria-pressed={language === "en"}>EN</button>
    </div>
  );
}

function UserMenu({ language }: { language: "es" | "en" }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  return (
    <details className="user-menu">
      <summary className="user-menu-trigger" aria-label={t("account")}>
        <UserRound size={18} />
      </summary>
      <div className="user-menu-popover">
        <div className="user-menu-profile">
          <span className="user-menu-avatar"><UserRound size={17} /></span>
          <div><strong>{t("guestUser")}</strong><span>{t("privateWardrobe")}</span></div>
        </div>
        <button className="user-menu-signout" type="button" disabled>
          <LogOut size={15} />
          {t("signOut")}
        </button>
        <p className="user-menu-note">{t("authenticationRequired")}</p>
      </div>
    </details>
  );
}
