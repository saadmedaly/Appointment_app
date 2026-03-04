"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function HomePage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const t = translations[lang];
  const tc = t.common;
  const th = t.home;

  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [upcomingApt, setUpcomingApt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      // 1. Get current user
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        router.push('/login');
        return;
      }

      if (authUser) {
        let profile = null;
        let role = 'patient';

        const { data: patientProfile } = await supabase.from('users').select('*').eq('id', authUser.id).single();
        if (patientProfile) {
          profile = patientProfile;
          role = 'patient';
        } else {
          const { data: docProfile } = await supabase.from('doctors').select('*').eq('id', authUser.id).single();
          if (docProfile) {
            profile = docProfile;
            role = 'doctor';
          } else {
            const { data: adminProfile } = await supabase.from('admins').select('*').eq('id', authUser.id).single();
            if (adminProfile) {
              profile = adminProfile;
              role = 'admin';
            }
          }
        }

        if (profile) {
          setUser({ ...profile, role });

          // Redirect doctors to their dashboard if they land on home
          if (role === 'doctor') {
            router.push('/doctor-dashboard');
            return;
          }
        }

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const { data: apts } = await supabase
          .from('appointments')
          .select('*, doctors!doctor_id(full_name, avatar_url, specialty)')
          .eq('patient_id', authUser.id)
          .gte('appointment_time', todayStart.toISOString())
          .order('appointment_time', { ascending: true })
          .limit(1);

        if (apts && apts.length > 0) setUpcomingApt(apts[0]);
      }

      // 2. Fetch all doctors
      const { data: docs } = await supabase
        .from('doctors')
        .select('id, full_name, avatar_url, specialty');
      if (docs) setDoctors(docs);

      setLoading(false);
    };

    fetchData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tc.loading}</div>;

  return (
    <div className="app-layout">
      {/* Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${isSidebarOpen ? 'visible' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h2>{tc.arabic === 'العربية' && lang === 'ar' ? 'تـيـلي هـيـلث' : 'TeleHealth'}</h2>
        </div>
        <nav className="sidebar-nav">
          <Link href="/" className="nav-item active">
            <span className="material-symbols-outlined">dashboard</span>
            {tc.dashboard}
          </Link>
          <Link href="/doctors" className="nav-item">
            <span className="material-symbols-outlined">search</span>
            {tc.searchDoctor}
          </Link>
          <Link href="/appointments" className="nav-item">
            <span className="material-symbols-outlined">calendar_today</span>
            {tc.myAppointments}
          </Link>
          <Link href="/medical-records" className="nav-item">
            <span className="material-symbols-outlined">description</span>
            {tc.medicalRecords}
          </Link>
          <Link href="/messages" className="nav-item">
            <span className="material-symbols-outlined">chat</span>
            {tc.messages}
          </Link>
          <Link href="/notifications" className="nav-item">
            <span className="material-symbols-outlined">notifications</span>
            {tc.notifications}
          </Link>
          <Link href="/profile" className="nav-item">
            <span className="material-symbols-outlined">person</span>
            {tc.profile}
          </Link>
        </nav>
        <div className="sidebar-nav" style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: lang === 'ar' ? 'right' : 'left' }}>
            <span className="material-symbols-outlined">logout</span>
            {tc.logout}
          </button>
        </div>
        <div className="sidebar-user">
          <img src={user?.avatar_url || "/images/patient-avatar.png"} alt="User Avatar" className="avatar" style={{ objectFit: 'cover' }} />
          <div className="user-info">
            <h4>{user?.full_name || tc.guest}</h4>
            <p>{user?.role === 'doctor' ? tc.doctor : tc.patient}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1>{tc.home}</h1>
          </div>
          <div className="topbar-search">
            <span className="material-symbols-outlined">search</span>
            <input type="text" placeholder={tc.searchPlaceholder} />
          </div>
          <div className="topbar-right">
            <LanguageSwitcher />
            {user ? null : (
              <Link href="/login" className="btn btn-primary" style={{ height: 40 }}>
                {tc.login}
              </Link>
            )}
            <button className="icon-btn">
              <span className="material-symbols-outlined">notifications</span>
            </button>
          </div>
        </div>

        <div className="page-container">
          {/* Welcome Card */}
          <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', border: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'start' }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                  {th.welcomeMsg.replace('{name}', user?.full_name ? user.full_name.split(' ')[0] : tc.guest)}
                </h2>
                <p style={{ opacity: 0.85, fontSize: 14 }}>
                  {upcomingApt ? th.upcomingSub : th.welcomeSub}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <Link href="/doctors" className="btn" style={{ background: 'white', color: 'var(--primary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
                  {th.newAppointment}
                </Link>
              </div>
            </div>
          </div>

          {/* Upcoming Appointment */}
          {upcomingApt && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <h3>{th.upcomingAppointments}</h3>
                <Link href="/appointments" className="view-all" style={{ textDecoration: 'none' }}>{tc.viewAll}</Link>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'var(--primary-light)', borderRadius: 'var(--radius)', border: '1px solid rgba(19,127,236,0.15)' }}>
                <img src={upcomingApt.doctors?.avatar_url || "/images/doctor-female-1.png"} alt="Doctor" className="avatar" style={{ width: 48, height: 48, objectFit: 'cover' }} />
                <div style={{ flex: 1, textAlign: 'start' }}>
                  <h4 style={{ fontSize: 14, fontWeight: 700 }}>{upcomingApt.doctors?.full_name}</h4>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{upcomingApt.doctors?.specialty || tc.doctor}</p>
                </div>
                <div style={{ textAlign: lang === 'ar' ? 'left' : 'right' }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>
                    {new Date(upcomingApt.appointment_time).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} - {new Date(upcomingApt.appointment_time).toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' }}>
                    <Link href="/video-consultation" className="btn btn-primary btn-sm">
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>
                      {th.joinNow}
                    </Link>
                    <button className="btn btn-secondary btn-sm">{tc.cancel}</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <Link href="/" className="stat-card" style={{ cursor: 'pointer', textAlign: 'start' }}>
              <div className="stat-info">
                <h4>{tc.dashboard}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{th.overview}</p>
              </div>
              <div className="stat-icon blue">
                <span className="material-symbols-outlined">dashboard</span>
              </div>
            </Link>
            <Link href="/appointments" className="stat-card" style={{ cursor: 'pointer', textAlign: 'start' }}>
              <div className="stat-info">
                <h4>{th.history}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{th.overview}</p>
              </div>
              <div className="stat-icon green">
                <span className="material-symbols-outlined">history</span>
              </div>
            </Link>
            <Link href="/medical-records" className="stat-card" style={{ cursor: 'pointer', textAlign: 'start' }}>
              <div className="stat-info">
                <h4>{th.results}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{th.overview}</p>
              </div>
              <div className="stat-icon orange">
                <span className="material-symbols-outlined">description</span>
              </div>
            </Link>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none', textAlign: 'start' }}>
              <div className="stat-info">
                <h4 style={{ color: 'rgba(255,255,255,0.8)' }}>{th.emergency}</h4>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{th.emergencyDesc}</p>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', fontSize: 22 }}>
                <span className="material-symbols-outlined" style={{ color: 'white' }}>emergency</span>
              </div>
            </div>
          </div>

          {/* Featured Doctors */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <h3>{th.featuredDoctors}</h3>
              <Link href="/doctors" className="view-all" style={{ textDecoration: 'none' }}>{tc.viewAll}</Link>
            </div>
            {doctors.length === 0 ? (
              <p style={{ textAlign: "center", padding: 20 }}>{th.noDoctors}</p>
            ) : (
              <div className="grid-3">
                {doctors.map(doc => (
                  <div key={doc.id} className="doctor-card" style={{ textAlign: 'center' }}>
                    <img src={doc.avatar_url || "/images/doctor-male-1.png"} alt={doc.full_name} className="doctor-avatar" style={{ objectFit: 'cover' }} />
                    <h4 style={{ fontSize: '15px' }}>{doc.full_name}</h4>
                    <p style={{ fontSize: '12px' }}>{doc.specialty || tc.doctor}</p>
                    <div className="star-rating" style={{ justifyContent: 'center', marginBottom: 8 }}>
                      <span className="material-symbols-outlined">star</span>
                      <span className="material-symbols-outlined">star</span>
                      <span className="material-symbols-outlined">star</span>
                      <span className="material-symbols-outlined">star</span>
                      <span className="material-symbols-outlined">star_half</span>
                    </div>
                    <Link href={`/doctor-profile?id=${doc.id}`} className="btn btn-outline btn-sm" style={{ width: '100%' }}>{th.visitProfile}</Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="footer">
            <p>{tc.footerRights}</p>
            <div className="footer-links" style={{ justifyContent: 'center' }}>
              <a href="#">{tc.privacyPolicy}</a>
              <a href="#">{tc.termsOfService}</a>
              <a href="#">{tc.support}</a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
