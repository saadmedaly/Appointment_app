"use client";
import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState('ar'); // default to Arabic

    useEffect(() => {
        // Load preference from localStorage
        const savedLang = localStorage.getItem('language');
        if (savedLang && (savedLang === 'ar' || savedLang === 'fr')) {
            setLang(savedLang);
        }
    }, []);

    const switchLanguage = (newLang) => {
        setLang(newLang);
        localStorage.setItem('language', newLang);
    };

    const dir = lang === 'ar' ? 'rtl' : 'ltr';

    return (
        <LanguageContext.Provider value={{ lang, setLang: switchLanguage, dir }}>
            <div dir={dir}>
                {children}
            </div>
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
