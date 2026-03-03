"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function DoctorsPage() {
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
            .select('*'); // Removed tricky reviews(rating) join to ensure it works

        if (error) {
            console.error("Critical: Error fetching doctors", error);
            setLoading(false);
            return;
        }

        if (data) {
            // Map the data to our UI structure
            const mappedDoctors = data.map(doc => {
                const reviews = doc.reviews || [];
                const numReviews = reviews.length;
                const avgRating = numReviews > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / numReviews).toFixed(1) : 0;

                return {
                    id: doc.id,
                    name: doc.full_name,
                    specialty: doc.specialty || "عام",
                    city: doc.city || "نواكشوط",
                    rating: parseFloat(avgRating),
                    reviews: numReviews,
                    experience: doc.experience_years || 5,
                    price: doc.consultation_fee || 150,
                    available: true,
                    nextSlot: "اليوم",
                    avatar: doc.avatar_url || "/images/doctor-male-1.png",
                    image: doc.avatar_url || "/images/doctor-male-1.png"
                };
            });
            setDoctors(mappedDoctors);
        } else {
            console.error("Error fetching doctors", error);
        }
        setLoading(false);
    };

    const specialties = [
        "جميع التخصصات",
        "الباطنة",
        "القلب",
        "الأعصاب",
        "الجلدية",
        "الأطفال",
        "العظام",
        "النساء والولادة",
        "العيون",
        "الأنف والأذن والحنجرة"
    ];

    const cities = ["جميع المدن", "نواكشوط", "نواذيبو", "روصو", "كيهيدي", "أطار", "زويرات"];

    const filteredDoctors = doctors.filter(doc => {
        const specialty = doc.specialty || "";
        const name = doc.name || "";

        if (filters.specialty && !specialty.includes(filters.specialty)) return false;
        if (filters.searchQuery && !name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="app-layout">
            {/* Sidebar Backdrop */}
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تلي هيلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item">
                        <span className="material-symbols-outlined">home</span>الرئيسية
                    </Link>
                    <Link href="/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">search</span>البحث عن أطباء
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>مواعيدي
                    </Link>
                    <Link href="/medical-records" className="nav-item">
                        <span className="material-symbols-outlined">description</span>السجلات الطبية
                    </Link>
                    <Link href="/messages" className="nav-item">
                        <span className="material-symbols-outlined">chat</span>الرسائل
                    </Link>
                </nav>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <div className="breadcrumb">
                            <Link href="/">الرئيسية</Link>
                            <span className="separator">/</span>
                            <span className="current">البحث عن أطباء</span>
                        </div>
                    </div>
                </div>

                <div className="page-container">
                    {/* Search Section */}
                    <div className="card" style={{ marginBottom: 24 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>ابحث عن طبيبك المثالي</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="ابحث بالاسم أو التخصص..."
                                value={filters.searchQuery}
                                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                            />
                            <select
                                className="form-select"
                                value={filters.specialty}
                                onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
                            >
                                {specialties.map(s => <option key={s} value={s === "جميع التخصصات" ? "" : s}>{s}</option>)}
                            </select>
                            <select
                                className="form-select"
                                value={filters.city}
                                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                            >
                                {cities.map(c => <option key={c} value={c === "جميع المدن" ? "" : c}>{c}</option>)}
                            </select>
                            <select
                                className="form-select"
                                value={filters.availability}
                                onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
                            >
                                <option value="">جميع الأطباء</option>
                                <option value="available">متاح الآن</option>
                                <option value="unavailable">غير متاح</option>
                            </select>
                        </div>
                    </div>

                    {/* Results Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            تم العثور على <strong>{filteredDoctors.length}</strong> طبيب
                        </p>
                        <select className="form-select" style={{ width: 180 }}>
                            <option>الأعلى تقييماً</option>
                            <option>الأقرب موعداً</option>
                            <option>الأقل سعراً</option>
                            <option>الأكثر خبرة</option>
                        </select>
                    </div>

                    {/* Doctors Grid */}
                    {loading ? (
                        <div style={{ textAlign: "center", padding: "40px" }}>جاري تحميل الأطباء...</div>
                    ) : (
                        <div style={{ display: 'grid', gap: 16 }}>
                            {filteredDoctors.map(doctor => (
                                <div key={doctor.id} className="card doctor-search-card" style={{ padding: 20 }}>
                                    <div className="doctor-search-card-content" style={{ display: 'flex', gap: 20 }}>
                                        <img
                                            src={doctor.image}
                                            alt={doctor.name}
                                            className="doctor-search-avatar"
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
                                                {doctor.available ? (
                                                    <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                                                        متاح الآن
                                                    </span>
                                                ) : (
                                                    <span className="badge" style={{ background: 'var(--border-light)', color: 'var(--text-muted)', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                                                        غير متاح
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{ display: 'flex', gap: 24, marginBottom: 12 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <div className="star-rating">
                                                        {[1, 2, 3, 4, 5].map(s => (
                                                            <span key={s} className={`material-symbols-outlined ${s > Math.floor(doctor.rating) ? 'empty' : ''}`} style={{ fontSize: 16 }}>
                                                                {s === Math.ceil(doctor.rating) && doctor.rating % 1 !== 0 ? 'star_half' : 'star'}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <span style={{ fontSize: 13, fontWeight: 600 }}>{doctor.rating}</span>
                                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({doctor.reviews} تقييم)</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13 }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>work</span>
                                                    {doctor.experience} سنة خبرة
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13 }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>location_on</span>
                                                    {doctor.city}
                                                </div>
                                            </div>

                                            <div className="doctor-search-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
                                                <div className="doctor-search-next-slot">
                                                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>أقرب موعد متاح</p>
                                                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)' }}>{doctor.nextSlot}</p>
                                                </div>
                                                <div className="doctor-search-actions" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <div className="doctor-search-price" style={{ textAlign: 'right', marginLeft: 16 }}>
                                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>سعر الكشف</p>
                                                        <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>{doctor.price} أوقية</p>
                                                    </div>
                                                    <div className="doctor-search-buttons" style={{ display: 'flex', gap: 8 }}>
                                                        <Link href={`/doctor-profile?id=${doctor.id}`} className="btn btn-outline btn-sm">
                                                            عرض الملف
                                                        </Link>
                                                        <Link href={`/booking?doctor=${doctor.id}`} className="btn btn-primary btn-sm">
                                                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_today</span>
                                                            احجز الآن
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

                    {/* Pagination */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                        <button className="btn btn-outline btn-sm" disabled>
                            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
                        </button>
                        <button className="btn btn-primary btn-sm">1</button>
                    </div>
                </div>
            </main>
        </div>
    );
}
