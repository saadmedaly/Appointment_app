"use client";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function ReportContent() {
    const searchParams = useSearchParams();
    const aptId = searchParams.get('appointment');

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            if (!aptId) {
                setLoading(false);
                return;
            }

            const { data } = await supabase
                .from('medical_reports')
                .select(`
                    id, diagnosis, prescription, lab_requirements, created_at,
                    patients:patient_id(id, full_name),
                    doctors:doctor_id(id, specialty, full_name)
                `)
                .eq('appointment_id', aptId)
                .single();

            if (data) setReport(data);
            setLoading(false);
        };
        fetchReport();
    }, [aptId]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري استخراج التقرير...</div>;
    if (!report) return <div style={{ padding: 40, textAlign: 'center' }}>لم يتم العثور على التقرير الطبي. التقرير قيد المراجعة أو غير موجود.</div>;

    const patientInfo = Array.isArray(report.patients) ? report.patients[0] : report.patients;
    const doctorInfo = Array.isArray(report.doctors) ? report.doctors[0] : report.doctors;
    const date = new Date(report.created_at).toLocaleDateString('ar-SA');

    return (
        <div className="page-container">
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>تفاصيل التقرير الطبي والوصفة</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24 }}>صدر في {date} • كلينيك جو ميديكال</p>

            <div className="report-card" style={{ marginBottom: 24, background: 'var(--white)', padding: 24, borderRadius: 'var(--radius)', border: '1px solid var(--border-light)' }}>
                <div className="report-header" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px dashed var(--border-light)', paddingBottom: 20, marginBottom: 20 }}>
                    <div>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4, color: 'var(--primary)' }}>مستشفى كلينيك جو الرقمي</h3>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>الخدمات الطبية عن بعد</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>هاتف: 920000000 | clinicgo.com</p>
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>الرقم المرجعي</p>
                        <p style={{ fontSize: 15, fontWeight: 700 }}>REF-{report.id.substring(0, 8).toUpperCase()}</p>
                    </div>
                </div>
                <div className="report-body">
                    <div className="grid-2" style={{ marginBottom: 24 }}>
                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>بيانات المريض</h4>
                            <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{patientInfo?.full_name || "غير معروف"}</p>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>رقم الملف: #PA-{patientInfo?.id?.substring(0, 4)}</p>
                        </div>
                        <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>الطبيب المعالج</h4>
                            <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{doctorInfo?.full_name || "غير معروف"}</p>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{doctorInfo?.specialty || "عام"}</p>
                        </div>
                    </div>

                    <div style={{ marginBottom: 24, padding: 20, border: '1px solid var(--danger-light)', background: 'var(--white)', borderRadius: 'var(--radius)' }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)' }}>
                            <span className="material-symbols-outlined">medical_information</span>
                            التشخيص الطبي الأساسي
                        </h4>
                        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.8 }}>
                            {report.diagnosis || "لا يوجد تشخيص مسجل."}
                        </p>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>medication</span>
                            الوصفة الطبية المشارة
                        </h4>
                        <div style={{ padding: 16, background: 'var(--primary-light)', borderRadius: 'var(--radius)', borderRight: '4px solid var(--primary)' }}>
                            <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.8 }}>
                                {report.prescription || "لا توجد وصفات طبية."}
                            </p>
                        </div>
                    </div>

                    <div style={{ marginBottom: 24, padding: 20, background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="material-symbols-outlined" style={{ color: 'var(--warning)' }}>science</span>
                            التحاليل والفحوصات المطلوبة
                        </h4>
                        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.8 }}>
                            {report.lab_requirements || "لا توجد طلبات إضافية."}
                        </p>
                    </div>

                    <div style={{ padding: 20, background: 'var(--bg)', borderRadius: 'var(--radius)', textAlign: 'center', marginTop: 40 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>توقيع الطـبـيـب الإلكتروني المسجل</p>
                        <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>{doctorInfo?.full_name}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>معتمد من نظام كلينيك جو</p>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
                هل لديك استفسار حول هذا التقرير؟{' '}
                <a href="#" style={{ color: 'var(--primary)', fontWeight: 600 }}>تواصل مع الدعم الفني</a>
            </div>
        </div>
    );
}

export default function MedicalReportPage() {
    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><h2>كلينيك جو</h2></div>
                <nav className="sidebar-nav">
                    <Link href="/" className="nav-item"><span className="material-symbols-outlined">home</span>الرئيسية</Link>
                    <Link href="/medical-records" className="nav-item active"><span className="material-symbols-outlined">description</span>السجلات الطبية</Link>
                    <Link href="/appointments" className="nav-item"><span className="material-symbols-outlined">calendar_today</span>المواعيد</Link>
                    <Link href="/messages" className="nav-item"><span className="material-symbols-outlined">chat</span>الرسائل</Link>
                </nav>
            </aside>
            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <div className="breadcrumb">
                            <Link href="/">الرئيسية</Link><span className="separator">/</span>
                            <Link href="/medical-records">السجلات الطبية</Link><span className="separator">/</span>
                            <span className="current">تفاصيل التقرير</span>
                        </div>
                    </div>
                    <div className="topbar-right">
                        <button className="btn btn-secondary btn-sm" onClick={() => window.print()}><span className="material-symbols-outlined" style={{ fontSize: 16 }}>print</span>طباعة</button>
                    </div>
                </div>
                <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>}>
                    <ReportContent />
                </Suspense>
            </main>
        </div>
    );
}
