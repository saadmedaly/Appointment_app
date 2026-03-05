"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function DoctorsPage() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const td = t.doctorSearch;
    const tc = t.common;

    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [filters, setFilters] = useState({
        specialty: "",
        city: "",
        availability: "",
        searchQuery: ""
    });

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('doctors')
            .select('*');

        if (error) {
            console.error("Critical: Error fetching doctors", error);
            setLoading(false);
            return;
        }

        if (data) {
            const mappedDoctors = data.map(doc => {
                const reviews = doc.reviews || [];
                const numReviews = reviews.length;
                const avgRating = numReviews > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / numReviews).toFixed(1) : 0;

                return {
                    id: doc.id,
                    name: doc.full_name,
                    specialty: doc.specialty || (lang === 'ar' ? "عام" : "Généraliste"),
                    city: doc.city || (lang === 'ar' ? "نواكشوط" : "Nouakchott"),
                    rating: parseFloat(avgRating),
                    reviews: numReviews,
                    experience: doc.experience_years || 5,
                    price: doc.consultation_fee || 1500,
                    available: true,
                    nextSlot: lang === 'ar' ? "اليوم" : "Aujourd'hui",
                    avatar: doc.avatar_url || "/images/doctor-male-1.png",
                    image: doc.avatar_url || "/images/doctor-male-1.png"
                };
            });
            setDoctors(mappedDoctors);
        }
        setLoading(false);
    };

    const specialtiesAr = [
        "جميع التخصصات", "الباطنة", "القلب", "الأعصاب", "الجلدية", "الأطفال", "العظام", "النساء والولادة", "العيون", "الأنف والأذن والحنجرة"
    ];

    const specialtiesFr = [
        "Toutes les spécialités", "Médecine interne", "Cardiologie", "Neurologie", "Dermatologie", "Pédiatrie", "Orthopédie", "Gynécologie", "Ophtalmologie", "ORL"
    ];

    const currentSpecialties = lang === 'ar' ? specialtiesAr : specialtiesFr;

    const citiesAr = ["جميع المدن", "نواكشوط", "نواذيبو", "كيفة", "كيهيدي", "روصو", "النعمة", "أطار", "سيلبابي", "الزويرات", "ألاك", "تجكجة", "العيون", "بوكي", "بوتيلميت", "أكجوجت"];
    const citiesFr = ["Toutes les villes", "Nouakchott", "Nouadhibou", "Kiffa", "Kaédi", "Rosso", "Néma", "Atar", "Sélibaby", "Zouérat", "Aleg", "Tidjikja", "Aioun", "Boghé", "Boutilimit", "Akjoujt"];

    const currentCities = lang === 'ar' ? citiesAr : citiesFr;

    const filteredDoctors = doctors.filter(doc => {
        const specialty = doc.specialty || "";
        const name = doc.name || "";

        if (filters.specialty && !specialty.includes(filters.specialty)) return false;
        if (filters.searchQuery && !name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'كـلـيـنـيـك جـو' : 'ClinicGo'}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item">
                        <span className="material-symbols-outlined">home</span>{t.auth.home}
                    </Link>
                    <Link href="/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">search</span>{td.viewProfile}
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>{tc.appointments}
                    </Link>
                    <Link href="/profile" className="nav-item">
                        <span className="material-symbols-outlined">person</span>{tc.profile}
                    </Link>
                </nav>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="breadcrumb" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <Link href="/" style={{ color: 'var(--text-muted)' }}>{t.auth.home}</Link>
                            <span className="separator">/</span>
                            <span className="current" style={{ fontWeight: 600 }}>{td.findPerfectDoctor}</span>
                        </div>
                    </div>
                </div>

                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="card" style={{ marginBottom: 24 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>{td.findPerfectDoctor}</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                            <input
                                type="text"
                                className="form-input"
                                placeholder={td.searchPlaceholder}
                                value={filters.searchQuery}
                                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                            />
                            <select
                                className="form-select"
                                value={filters.specialty}
                                onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
                            >
                                {currentSpecialties.map(s => <option key={s} value={s.includes("جميع") || s.includes("Toutes") ? "" : s}>{s}</option>)}
                            </select>
                            <select
                                className="form-select"
                                value={filters.city}
                                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                            >
                                {currentCities.map(c => <option key={c} value={c.includes("جميع") || c.includes("Toutes") ? "" : c}>{c}</option>)}
                            </select>
                            <select
                                className="form-select"
                                value={filters.availability}
                                onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                            >
                                <option value="">{td.allDoctors}</option>
                                <option value="available">{td.availableNow}</option>
                                <option value="unavailable">{td.unavailable}</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'تم العثور على' : ''} <strong>{filteredDoctors.length}</strong> {lang === 'ar' ? 'طبيب' : td.foundDoctors}
                        </p>
                        <select className="form-select" style={{ width: 180 }}>
                            <option>{td.highestRated}</option>
                            <option>{td.nearestAppointment}</option>
                            <option>{td.lowestPrice}</option>
                            <option>{td.mostExperienced}</option>
                        </select>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: "center", padding: "40px" }}>{td.loadingDoctors}</div>
                    ) : (
                        <div style={{ display: 'grid', gap: 16 }}>
                            {filteredDoctors.map(doctor => (
                                <div key={doctor.id} className="card doctor-search-card" style={{ padding: 20 }}>
                                    <div style={{ display: 'flex', gap: 20, flexDirection: 'row' }}>
                                        <img
                                            src={doctor.image}
                                            alt={doctor.name}
                                            style={{
                                                width: 100,
                                                height: 100,
                                                borderRadius: 'var(--radius)',
                                                objectFit: 'cover'
                                            }}
                                        />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                                                <div>
                                                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{doctor.name}</h3>
                                                    <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{doctor.specialty}</p>
                                                </div>
                                                <span className="badge" style={{
                                                    background: doctor.available ? 'var(--success-light)' : 'var(--border-light)',
                                                    color: doctor.available ? 'var(--success)' : 'var(--text-muted)',
                                                    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600
                                                }}>
                                                    {doctor.available ? td.availableNow : td.unavailable}
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', gap: 24, marginBottom: 12, flexWrap: 'wrap' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <div className="star-rating" style={{ color: '#fbbf24', display: 'flex' }}>
                                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>star</span>
                                                    </div>
                                                    <span style={{ fontSize: 13, fontWeight: 600 }}>{doctor.rating || 4.8}</span>
                                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({doctor.reviews} {lang === 'ar' ? 'تقييم' : 'avis'})</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13 }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>work</span>
                                                    {doctor.experience} {td.yearsExperience}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13 }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>location_on</span>
                                                    {doctor.city}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
                                                <div>
                                                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{td.nextAvailableSlot}</p>
                                                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)' }}>{doctor.nextSlot}</p>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                                                    <div style={{ textAlign: lang === 'ar' ? 'left' : 'right', marginLeft: lang === 'ar' ? 16 : 0, marginRight: lang === 'ar' ? 0 : 16 }}>
                                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{td.consultationPrice}</p>
                                                        <p style={{ fontSize: 18, fontWeight: 700 }}>{doctor.price} {lang === 'ar' ? 'أوقية' : 'MRU'}</p>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                        <Link href={`/doctor-profile?id=${doctor.id}`} className="btn btn-outline btn-sm">
                                                            {td.viewProfile}
                                                        </Link>
                                                        <Link href={`/booking?doctor=${doctor.id}`} className="btn btn-primary btn-sm">
                                                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_today</span>
                                                            {td.bookNow}
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
