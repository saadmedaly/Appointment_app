"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminRevenue() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.admin;
    const tc = t.common;

    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;

    return (
        <div className="app-layout">
            <div
                className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <h2>{ta.platformManager}</h2>
                    <span>{ta.medicalControlPanel}</span>
                </div>
                <nav className="sidebar-nav">
                    <Link href="/admin" className="nav-item">
                        <span className="material-symbols-outlined">dashboard</span>
                        {ta.dashboard}
                    </Link>
                    <Link href="/admin/users" className="nav-item">
                        <span className="material-symbols-outlined">group</span>
                        {ta.users}
                    </Link>
                    <Link href="/admin/doctors" className="nav-item">
                        <span className="material-symbols-outlined">stethoscope</span>
                        {ta.doctors}
                    </Link>
                    <Link href="/admin/appointments" className="nav-item">
                        <span className="material-symbols-outlined">event</span>
                        {ta.appointments}
                    </Link>
                    <Link href="/admin/revenue" className="nav-item active">
                        <span className="material-symbols-outlined">payments</span>
                        {ta.payments}
                    </Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={async () => { await supabase.auth.signOut(); router.push('/login'); }} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left' }}>
                        <span className="material-symbols-outlined">logout</span>
                        {tc.logout}
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
                            <span className="material-symbols-outlined">menu</span>
                        </button>
                        <h1>{ta.financialReports}</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder={lang === 'ar' ? "ابحث ..." : "Rechercher..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="topbar-right">
                        <LanguageSwitcher />
                        <button className="icon-btn"><span className="material-symbols-outlined">notifications</span></button>
                    </div>
                </div>
                <div className="page-container" style={{ textAlign: 'start' }}>
                    <div className="stats-grid" style={{ gridTemplateColumns: '1fr', marginBottom: 24 }}>
                        <div className="stat-card" style={{ borderRight: '4px solid var(--primary)' }}>
                            <div className="stat-info">
                                <h4>{ta.totalActualRevenue}</h4>
                                <div className="stat-value">{totalRevenue.toLocaleString()} {payments[0]?.currency || 'MRU'}</div>
                            </div>
                            <div className="stat-icon blue"><span className="material-symbols-outlined">account_balance_wallet</span></div>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 20 }}>{ta.transactionDetails} ({filteredPayments.length})</h3>
                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>{ta.transactionId}</th>
                                        <th>{ta.patient}</th>
                                        <th>{ta.beneficiaryDoctor}</th>
                                        <th>{ta.amount}</th>
                                        <th>{ta.timing}</th>
                                        <th>{ta.status}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPayments.map((p) => (
                                        <tr key={p.id}>
                                            <td style={{ fontSize: 12, fontFamily: 'monospace' }}>{p.payment_id ? `${p.payment_id.slice(0, 12)}...` : `#BK-${p.id.slice(0, 8).toUpperCase()}`}</td>
                                            <td>{p.users?.full_name}</td>
                                            <td>{p.doctors?.full_name}</td>
                                            <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{Number(p.payment_amount).toLocaleString()} {p.currency || 'MRU'}</td>
                                            <td>{new Date(p.appointment_time).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</td>
                                            <td><span className="badge badge-success">{ta.paid}</span></td>
                                        </tr>
                                    ))}
                                    {filteredPayments.length === 0 && (
                                        <tr>
                                            <td colSpan={6} style={{ textAlign: 'center', padding: 20 }}>
                                                {payments.length === 0 ? ta.noPayments : ta.noResults}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
