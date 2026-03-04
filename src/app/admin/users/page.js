"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AdminUsers() {
    const { lang } = useLanguage();
    const t = translations[lang];
    const ta = t.admin;
    const tc = t.common;

    const [users, setUsers] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            const { data: { user: adminUser } } = await supabase.auth.getUser();
            if (!adminUser) {
                router.push('/login');
                return;
            }

            const [
                { data: patientList },
                { data: doctorList },
                { data: adminList }
            ] = await Promise.all([
                supabase.from('users').select('*').order('created_at', { ascending: false }),
                supabase.from('doctors').select('*').order('created_at', { ascending: false }),
                supabase.from('admins').select('*').order('created_at', { ascending: false })
            ]);

            if (patientList) setUsers(patientList);
            if (doctorList) setDoctors(doctorList);
            if (adminList) setAdmins(adminList);
            setLoading(false);
        };
        fetchUsers();
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    const filterUsers = (list) => {
        if (!searchTerm) return list;
        return list.filter(u =>
            (u.full_name && u.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    };

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>{tc.loading}</div>;

    const UserTable = ({ title, data, type }) => (
        <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
                <h3>{title} ({data.length})</h3>
            </div>
            <div className="table-responsive">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>{lang === 'ar' ? 'الاسم' : 'Nom'}</th>
                            <th>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</th>
                            {type === 'doctor' && <th>{lang === 'ar' ? 'التخصص' : 'Spécialité'}</th>}
                            <th>{lang === 'ar' ? 'تاريخ التسجيل' : 'Date d\'inscription'}</th>
                            <th>{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.length === 0 ? (
                            <tr><td colSpan={type === 'doctor' ? 5 : 4} style={{ textAlign: 'center', padding: 20 }}>{lang === 'ar' ? 'لا يوجد مستخدمين' : 'Aucun utilisateur'}</td></tr>
                        ) : (
                            data.map(user => (
                                <tr key={user.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div className="avatar" style={{ width: 32, height: 32, background: 'var(--bg-secondary)', color: 'var(--primary)', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {user.full_name ? user.full_name.charAt(0) : '?'}
                                            </div>
                                            <span>{user.full_name}</span>
                                        </div>
                                    </td>
                                    <td>{user.email}</td>
                                    {type === 'doctor' && <td>{user.specialty || (lang === 'ar' ? 'غير محدد' : 'Non défini')}</td>}
                                    <td>{new Date(user.created_at).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR')}</td>
                                    <td>
                                        <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                                            {lang === 'ar' ? 'نشط' : 'Actif'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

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
                    <Link href="/admin/users" className="nav-item active">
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
                    <Link href="/admin/revenue" className="nav-item">
                        <span className="material-symbols-outlined">payments</span>
                        {ta.payments}
                    </Link>
                </nav>
                <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left' }}>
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
                        <h1>{ta.users}</h1>
                    </div>
                    <div className="topbar-search">
                        <span className="material-symbols-outlined">search</span>
                        <input
                            type="text"
                            placeholder={lang === 'ar' ? "ابحث عن مستخدم..." : "Rechercher un utilisateur..."}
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
                    <UserTable title={lang === 'ar' ? 'المرضى' : 'Patients'} data={filterUsers(users)} type="patient" />
                    <UserTable title={lang === 'ar' ? 'الأطباء' : 'Médecins'} data={filterUsers(doctors)} type="doctor" />
                    <UserTable title={lang === 'ar' ? 'المسؤولين' : 'Administrateurs'} data={filterUsers(admins)} type="admin" />
                </div>
            </main>
        </div>
    );
}
