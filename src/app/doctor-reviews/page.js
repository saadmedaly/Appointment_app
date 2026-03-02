"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function ReviewsContent() {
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

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;
    if (!doctor) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على الطبيب</div>;

    const averageRating = reviews.length ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : "0.0";
    const specialty = doctor?.specialty || "طبيب";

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
                                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{reviews.length} تقييم</p>
                            </div>
                            <div style={{ borderRight: '1px solid var(--border-light)', paddingRight: 24 }}>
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
                        حجز موعد
                    </Link>
                </div>
            </div>

            {/* Reviews List */}
            <div className="card">
                <div className="card-header">
                    <h3>تقييمات وآراء المرضى</h3>
                    <select className="form-select" style={{ width: 160 }}>
                        <option>الأحدث</option>
                        <option>الأعلى تقييماً</option>
                        <option>الأقل تقييماً</option>
                    </select>
                </div>
                {reviews.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>لا توجد تقييمات مسجلة حتى الآن.</p>
                ) : (
                    reviews.map((review, i) => (
                        <div key={review.id} style={{ padding: '20px 0', borderBottom: i < reviews.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    {review.users?.avatar_url ? (
                                        <img src={review.users.avatar_url} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" />
                                    ) : (
                                        <div className="avatar" style={{ background: 'var(--primary)', color: 'white' }}>
                                            {review.users?.full_name?.charAt(0) || "م"}
                                        </div>
                                    )}
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: 14 }}>{review.users?.full_name || "مريض"}</p>
                                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(review.created_at).toLocaleDateString('ar-SA')}</p>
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
    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><h2>تلي هيلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item active"><span className="material-symbols-outlined">search</span>البحث عن أطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>مواعيدي</Link>
                    <Link href="/medical-records" className="nav-item"><span className="material-symbols-outlined">description</span>السجلات الطبية</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <div className="breadcrumb">
                            <Link href="/">الرئيسية</Link><span className="separator">/</span>
                            <Link href="/doctors">الأطباء</Link><span className="separator">/</span>
                            <span className="current">التقييمات</span>
                        </div>
                    </div>
                </div>
                <div className="page-container">
                    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>}>
                        <ReviewsContent />
                    </Suspense>
                </div>
            </main>
        </div>
    );
}
