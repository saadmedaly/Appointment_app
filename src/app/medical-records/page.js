"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function MedicalRecords() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        const fetchRecords = async () => {
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (!currentUser) {
                setLoading(false);
                return;
            }

            // Fetch patient user info
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', currentUser.id)
                .single();
            if (profile) setUser(profile);

            // Fetch medical reports
            const { data: recordsData, error } = await supabase
                .from('medical_reports')
                .select(`
                    id, diagnosis, prescription, lab_requirements, created_at,
                    doctors:doctor_id(id, specialty, full_name)
                `)
                .eq('patient_id', currentUser.id)
                .order('created_at', { ascending: false });

            if (recordsData) {
                setReports(recordsData);
            }
            setLoading(false);
        };
        fetchRecords();
    }, []);

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo"><h2>تلي هيلث</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>البحث عن أطباء</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>مواعيدي</Link>
                    <Link href="/medical-records" className="nav-item active"><span className="material-symbols-outlined">description</span>السجلات الطبية</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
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
                            <span className="current">السجلات الطبية</span>
                        </div>
                    </div>
                </div>

                <div className="page-container">
                    <div className="card" style={{ marginBottom: 24 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>سجلاتك الطبية وتقاريرك</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>تجد هنا جميع التقارير الطبية، التشخيصات والوصفات المرتبطة بمواعيدك السابقة.</p>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>جاري استرجاع السجلات...</div>
                    ) : reports.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 'var(--radius)' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--text-muted)', opacity: 0.5 }}>folder_off</span>
                            <h3 style={{ marginTop: 16, fontSize: 18, fontWeight: 600, color: 'var(--text-secondary)' }}>لا توجد سجلات طبية</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 8 }}>يبدو أنه ليس لديك أي تقارير مسجلة حتى الآن.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: 16 }}>
                            {reports.map((report) => {
                                const docInfo = report.doctors;
                                const docName = docInfo?.full_name || "طبيب مجهول";
                                const docSpec = docInfo?.specialty || "عام";
                                const date = new Date(report.created_at).toLocaleDateString('ar-SA');

                                return (
                                    <div key={report.id} className="card" style={{ padding: 20 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                                            <div>
                                                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>
                                                    زيارة: {docName}
                                                </h3>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                                                    التخصص: {docSpec} | التاريخ: {date}
                                                </p>
                                            </div>
                                            <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 12px', borderRadius: 20, fontSize: 12 }}>
                                                استشارة مكتملة
                                            </span>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
                                            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 'var(--radius)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--info)' }}>text_snippet</span>
                                                    التشخيص
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.diagnosis || "لا يوجد تشخيص مسجل."}</p>
                                            </div>

                                            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 'var(--radius)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--success)' }}>medication</span>
                                                    الوصفة الطبية
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.prescription || "لا توجد وصفات طبية."}</p>
                                            </div>

                                            <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 'var(--radius)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--warning)' }}>science</span>
                                                    التحاليل المطلوبة
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.lab_requirements || "لا توجد تحاليل مطلوبة."}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
