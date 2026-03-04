"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

function ReviewsContent() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const tr = t.reviews;
    const tc = t.common;

    const searchParams = useSearchParams();
    const doctorId = searchParams.get('id');

    const [doctor, setDoctor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            if (!doctorId) {
                setLoading(false);
                return;
            }

            // Fetch doctor
            const { data: docData } = await supabase
                .from('doctors')
                .select(`id, full_name, avatar_url, specialty`)
                .eq('id', doctorId)
                .single();
            if (docData) setDoctor(docData);

            // Fetch reviews
            const { data: revData } = await supabase
                .from('reviews')
                .select(`id, rating, comment, created_at, users!patient_id(full_name, avatar_url)`)
                .eq('doctor_id', doctorId)
                .order('created_at', { ascending: false });

            if (revData) setReviews(revData);
            setLoading(false);
        };
        fetchReviews();
    }, [doctorId]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>{lang === 'ar' ? 'لم يتم العثور على الطبيب' : 'Médecin introuvable'}</div>;

    const averageRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : "0.0";
    const specialty = doctor?.specialty || (lang === 'ar' ? "طبيب" : "Médecin");

    return (
        <>
            {/* Doctor Info */}
            <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                    <img src={doctor.avatar_url || "/images/doctor-male-1.png"} alt={doctor.full_name} style={{ width: 80, height: 80, borderRadius: 'var(--radius)', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 800 }}>{doctor.full_name}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{specialty}</p>
                        <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>{averageRating}</p>
                                <div className="star-rating" style={{ justifyContent: 'center' }}>
                                    {[1, 2, 3, 4, 5].map(s => <span key={s} className={`material-symbols-outlined ${s > Math.round(averageRating) ? 'empty' : ''}`}>star</span>)}
                                </div>
                                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{reviews.length} {reviews.length === 1 ? tr.rating : tr.ratings}</p>
                            </div>
                            <div style={{ borderRight: lang === 'ar' ? 'none' : '1px solid var(--border-light)', borderLeft: lang === 'ar' ? '1px solid var(--border-light)' : 'none', paddingRight: lang === 'ar' ? 0 : 24, paddingLeft: lang === 'ar' ? 24 : 0 }}>
                                {[5, 4, 3, 2, 1].map(stars => {
                                    const count = reviews.filter(r => Math.round(r.rating) === stars).length;
                                    const percent = reviews.length ? (count / reviews.length) * 100 : 0;
                                    return (
                                        <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                            <span style={{ fontSize: 12, width: 14, textAlign: 'center' }}>{stars}</span>
                                            <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#fbbf24' }}>star</span>
                                            <div style={{ width: 120, height: 6, background: 'var(--border-light)', borderRadius: 3 }}>
                                                <div style={{ height: '100%', borderRadius: 3, background: '#fbbf24', width: `${percent}%` }}></div>
                                            </div>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 24 }}>{count}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <Link href={`/booking?doctor=${doctor.id}`} className="btn btn-primary">
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_today</span>
                        {tr.bookAppointment}
                    </Link>
                </div>
            </div>

            {/* Reviews List */}
            <div className="card">
                <div className="card-header">
                    <h3>{tr.patientReviewsTitle}</h3>
                    <select className="form-select" style={{ width: 160 }}>
                        <option>{tr.latest}</option>
                        <option>{tr.highestRatedFirst}</option>
                        <option>{tr.lowestRatedFirst}</option>
                    </select>
                </div>
                {reviews.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>{tr.noReviewsDesc}</p>
                ) : (
                    reviews.map((review, i) => (
                        <div key={review.id} style={{ padding: '20px 0', borderBottom: i < reviews.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    {review.users?.avatar_url ? (
                                        <img src={review.users.avatar_url} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                    ) : (
                                        <div className="avatar" style={{ background: 'var(--primary)', color: 'white' }}>
                                            {review.users?.full_name?.charAt(0) || (lang === 'ar' ? "م" : "P")}
                                        </div>
                                    )}
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: 14 }}>{review.users?.full_name || (lang === 'ar' ? "مريض" : "Patient")}</p>
                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(review.created_at).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</p>
                                    </div>
                                </div>
                                <div className="star-rating">
                                    {[1, 2, 3, 4, 5].map(s => (
                                        <span key={s} className={`material-symbols-outlined ${s > review.rating ? 'empty' : ''}`}>star</span>
                                    ))}
                                </div>
                            </div>
                            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.8 }}>{review.comment}</p>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}

export default function DoctorReviews() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'كـلـيـنـي\u0643 \u062C\u0648' : 'ClinicGo'}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item">
                        <span className="material-symbols-outlined">home</span>{t.auth.home}
                    </Link>
                    <Link href="/doctors" className="nav-item active">
                        <span className="material-symbols-outlined">search</span>{t.doctorSearch.viewProfile}
                    </Link>
                    <Link href="/appointments" className="nav-item">
                        <span className="material-symbols-outlined">calendar_today</span>{t.common.appointments}
                    </Link>
                    <Link href="/profile" className="nav-item">
                        <span className="material-symbols-outlined">person</span>{t.common.profile}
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
                            <Link href="/">{t.auth.home}</Link><span className="separator">/</span>
                            <Link href="/doctors">{lang === 'ar' ? 'الأطباء' : 'Médecins'}</Link><span className="separator">/</span>
                            <span className="current">{lang === 'ar' ? 'التقييمات' : 'Avis'}</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>{t.common.loading}</div>}>
                        <ReviewsContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
