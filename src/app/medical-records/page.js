"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";

export default function MedicalRecords() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const tm = t.medicalRecords;
    const tc = t.common;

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

            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', currentUser.id)
                .single();
            if (profile) setUser(profile);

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
                <div className="sidebar-logo"><h2>{lang === 'ar' ? 'تـيـلي هـيـلث' : 'TeleHealth'}</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>{t.auth.home}</Link>
                    <Link href="/doctors" className="nav-item"><span className="material-symbols-outlined">search</span>{lang === 'ar' ? 'الأطباء' : 'Médecins'}</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>{tc.appointments}</Link>
                    <Link href="/medical-records" className="nav-item active"><span className="material-symbols-outlined">description</span>{tc.myRecords}</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>{t.profile.messages}</Link>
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
                            <span className="current" style={{ fontWeight: 600 }}>{tm.medicalRecordsTitle}</span>
                        </div>
                    </div>
                </div>

                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="card" style={{ marginBottom: 24 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{tm.medicalRecordsTitle}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>{tm.medicalRecordsDesc}</p>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>{tm.fetchingRecords}</div>
                    ) : reports.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 'var(--radius)' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--text-muted)', opacity: 0.5 }}>folder_off</span>
                            <h3 style={{ marginTop: 16, fontSize: 18, fontWeight: 600, color: 'var(--text-secondary)' }}>{tm.noRecords}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 8 }}>{tm.noRecordsDesc}</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: 16 }}>
                            {reports.map((report) => {
                                const docInfo = report.doctors;
                                const docName = docInfo?.full_name || (lang === 'ar' ? "طبيب مجهول" : "Médecin inconnu");
                                const docSpec = docInfo?.specialty || (lang === 'ar' ? "عام" : "Généraliste");
                                const date = new Date(report.created_at).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR');

                                return (
                                    <div key={report.id} className="card" style={{ padding: 20 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexDirection: 'row' }}>
                                            <div>
                                                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>
                                                    {tm.visit}: {docName}
                                                </h3>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                                                    {lang === 'ar' ? 'التخصص' : 'Spécialité'}: {docSpec} | {lang === 'ar' ? 'التاريخ' : 'Date'}: {date}
                                                </p>
                                            </div>
                                            <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 12px', borderRadius: 20, fontSize: 12 }}>
                                                {tm.completedConsultation}
                                            </span>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
                                            <div style={{ background: 'var(--bg-light)', padding: 12, borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--info)' }}>text_snippet</span>
                                                    {tm.diagnosis}
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.diagnosis || (lang === 'ar' ? "لا يوجد تشخيص مسجل." : "Aucun diagnostic.")}</p>
                                            </div>

                                            <div style={{ background: 'var(--bg-light)', padding: 12, borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--success)' }}>medication</span>
                                                    {tm.prescription}
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.prescription || (lang === 'ar' ? "لا توجد وصفات طبية." : "Aucune ordonnance.")}</p>
                                            </div>

                                            <div style={{ background: 'var(--bg-light)', padding: 12, borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)' }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--warning)' }}>science</span>
                                                    {tm.labRequirements}
                                                </h4>
                                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{report.lab_requirements || (lang === 'ar' ? "لا توجد تحاليل مطلوبة." : "Aucune analyse.")}</p>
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
