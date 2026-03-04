"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminAppointments() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.admin;
    const tc = t.common;

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [adminUser, setAdminUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const router = useRouter();

    useEffect(() => {
        const fetchAppointments = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('admins').select('*').eq('id', user.id).single();
                if (data) setAdminUser(data);
                else router.push('/admin');
            } else {
                router.push('/login');
            }

            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    id, 
                    appointment_time, 
                    status, 
                    reason,
                    patient_id,
                    doctor_id,
                    doctors(full_name, specialty),
                    users!patient_id(full_name)
                `)
                .order('appointment_time', { ascending: false });

            if (data) setAppointments(data);
            if (error) console.error("Error fetching appointments:", error);
            setLoading(false);
        };
        fetchAppointments();
    }, [router]);

    const handleUpdateStatus = async (id, newStatus) => {
        const { error } = await supabase.from('appointments').update({ status: newStatus }).eq('id', id);
        if (!error) {
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
        } else {
            alert((lang === 'ar' ? "فشل في تحديث الحالة: " : "Échec de la mise à jour du statut: ") + error.message);
        }
    };

    const filteredAppointments = appointments.filter(apt =>
        apt.users?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctors?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;

    const statusBadge = (status) => {
        switch (status) {
            case 'confirmed': return <span className="badge badge-success">{ta.confirmed}</span>;
            case 'pending': return <span className="badge badge-warning">{ta.pending}</span>;
            case 'completed': return <span className="badge badge-info">{ta.completed}</span>;
            case 'cancelled': return <span className="badge badge-danger">{ta.cancelled}</span>;
            default: return <span className="badge badge-primary">{status}</span>;
        }
    };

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
                    <Link href="/admin/appointments" className="nav-item active">
                        <span className="material-symbols-outlined">event</span>
                        {ta.appointments}
                    </Link>
                    <Link href="/admin/revenue" className="nav-item">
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
                        <h1>{ta.manageAppointments}</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder={lang === 'ar' ? "ابحث عن موعد..." : "Rechercher un RDV..."}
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
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3>{ta.appointmentHistory} ({filteredAppointments.length})</h3>
                        </div>
                        <div className="table-responsive">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>{ta.patient}</th>
                                        <th>{ta.doctor}</th>
                                        <th>{ta.time}</th>
                                        <th>{ta.status}</th>
                                        <th>{ta.actions}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAppointments.map((apt) => (
                                        <tr key={apt.id}>
                                            <td>{apt.users?.full_name || "N/A"}</td>
                                            <td>{apt.doctors?.full_name || "N/A"}</td>
                                            <td>{new Date(apt.appointment_time).toLocaleString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                            <td>{statusBadge(apt.status)}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    <button onClick={() => handleUpdateStatus(apt.id, 'confirmed')} className="btn btn-secondary btn-sm" title={ta.confirmed}>
                                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span>
                                                    </button>
                                                    <button onClick={() => handleUpdateStatus(apt.id, 'completed')} className="btn btn-secondary btn-sm" title={ta.completed}>
                                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>verified_user</span>
                                                    </button>
                                                    <button onClick={() => handleUpdateStatus(apt.id, 'cancelled')} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }} title={ta.cancelled}>
                                                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredAppointments.length === 0 && (
                                        <tr>
                                            <td colSpan={5} style={{ textAlign: 'center', padding: 20 }}>
                                                {appointments.length === 0 ? ta.noAppointments : ta.noResults}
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
