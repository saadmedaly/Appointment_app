"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminRevenue() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    useEffect(() => {
        const fetchRevenue = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('admins').select('*').eq('id', user.id).single();
                if (data) setAdminUser(data);
                else router.push('/admin');
            } else {
                router.push('/login');
            }

            // Fetch confirmed or completed appointments with financial data
            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    id, 
                    appointment_time, 
                    status,
                    payment_amount,
                    payment_id,
                    currency,
                    doctors(full_name, consultation_fee),
                    users!patient_id(full_name)
                `)
                .not('payment_amount', 'is', null)
                .order('appointment_time', { ascending: false });

            if (data) setPayments(data);
            if (error) console.error("Error fetching revenue:", error);
            setLoading(false);
        };
        fetchRevenue();
    }, [router]);

    const filteredPayments = payments.filter(p =>
        p.users?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.doctors?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.payment_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalRevenue = payments.reduce((acc, curr) => acc + (Number(curr.payment_amount) || curr.doctors?.consultation_fee || 0), 0);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>جاري التحميل...</div>;

    return (
        <div className="app-layout">
            <aside className="sidebar" dir="rtl">
                <div className="sidebar-logo">
                    <h2>مدير المنصة</h2>
                    <span>لوحة التحكم الطبية</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item">
                        <span className="material-symbols-outlined">dashboard</span>
                        لوحة القيادة
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        المستخدمين
                    </Link>
                    <Link href="/admin/doctors" className="nav-item">
                        <span className="material-symbols-outlined">stethoscope</span>
                        الأطباء
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        المواعيد
                    </Link>
                    <Link href="/admin/revenue" className="nav-item active">
                        <span className="material-symbols-outlined">payments</span>
                        المدفوعات
                    </Link>
                </nav>
                <div className="sidebar-user" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto' }}>
                    <div className="avatar" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {adminUser?.full_name ? adminUser.full_name.charAt(0) : "أ"}
                    </div>
                    <div className="user-info">
                        <h4>{adminUser?.full_name || "مدير النظام"}</h4>
                        <p>المشرف العام</p>
                    </div>
                </div>
            </aside>

            <main className="main-content" dir="rtl">
                <div className="topbar">
                    <div className="topbar-left"><h1>التقارير المالية</h1></div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder="بحث برقم المعاملة أو المريض أو الطبيب..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="page-container">
                    <div className="stats-grid" style={{ gridTemplateColumns: '1fr', marginBottom: 24 }}>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--primary)' }}>
                            <div className="stat-info">
                                <h4>إجمالي الإيرادات الفعلية</h4>
                                <div className="stat-value">{totalRevenue.toLocaleString()} {payments[0]?.currency || 'MRU'}</div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">account_balance_wallet</span></div>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 20 }}>تفاصيل المعاملات المالية ({filteredPayments.length})</h3>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>رقم المعاملة</th>
                                    <th>المريض</th>
                                    <th>الطبيب المستفيد</th>
                                    <th>المبلغ</th>
                                    <th>التوقيت</th>
                                    <th>الحالة</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayments.map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontSize: 12, fontFamily: 'monospace' }}>{p.payment_id ? `${p.payment_id.slice(0, 12)}...` : `#BK-${p.id.slice(0, 8).toUpperCase()}`}</td>
                                        <td>{p.users?.full_name}</td>
                                        <td>{p.doctors?.full_name}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{Number(p.payment_amount).toLocaleString()} {p.currency || 'MRU'}</td>
                                        <td>{new Date(p.appointment_time).toLocaleDateString('ar-SA')}</td>
                                        <td><span className="badge badge-success">مدفوع</span></td>
                                    </tr>
                                ))}
                                {filteredPayments.length === 0 && (
                                    <tr>
                                        <td colSpan={6} style={{ textAlign: 'center', padding: 20 }}>
                                            {payments.length === 0 ? "لا توجد مدفوعات مؤكدة حالياً" : "لا توجد نتائج مطابقة لبحثك"}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
