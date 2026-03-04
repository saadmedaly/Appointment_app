"use client";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function LanguageSwitcher() {
    const { lang, setLang } = useLanguage();
    const t = translations[lang].common;

    return (
        <div className="language-switcher" style={{ display: 'flex', gap: 8 }}>
            <button
                className={`btn btn-sm ${lang === 'ar' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setLang('ar')}
                style={{ padding: '4px 8px', fontSize: 12 }}
            >
                {t.arabic}
            </button>
            <button
                className={`btn btn-sm ${lang === 'fr' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setLang('fr')}
                style={{ padding: '4px 8px', fontSize: 12 }}
            >
                {t.french}
            </button>
        </div>
    );
}
