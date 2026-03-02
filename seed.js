import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ugszmrwjllwtoyslrcfx.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVnc3ptcndqbGx3dG95c2xyY2Z4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMTUyMTMsImV4cCI6MjA4Nzg5MTIxM30.QvF82GmQzkM6lnfwlFvNvZYwN81YJUXuaMojGlSUSBY';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
    console.log("Seeding dummy data into Supabase (3 separate tables)...");

    const pat1_id = crypto.randomUUID();
    const doc1_id = crypto.randomUUID();
    const doc2_id = crypto.randomUUID();
    const admin1_id = crypto.randomUUID();

    // 1. Insert patient into users
    const { error: ePats } = await supabase.from('users').upsert([
        { id: pat1_id, full_name: 'مريض تجريبي', email: 'patient@test.com', avatar_url: null }
    ]);
    if (ePats) console.error("Error inserting patient:", ePats);

    // 2. Insert doctors into doctors table
    const { error: eDocs } = await supabase.from('doctors').upsert([
        { id: doc1_id, full_name: 'د. أحمد علي', email: 'ahmed@test.com', avatar_url: '/images/doctor-male-1.png', specialty: 'استشاري أمراض القلب', bio: 'خبرة طويلة في تشخيص وعلاج أمراض القلب والأوعية الدموية.', experience_years: 15, clinic_name: 'عيادات القلب المتقدمة' },
        { id: doc2_id, full_name: 'د. سارة منصور', email: 'sara@test.com', avatar_url: '/images/doctor-female-1.png', specialty: 'أخصائية طب الأطفال', bio: 'متخصصة في متابعة نمو الأطفال وعلاج الأمراض الشائعة.', experience_years: 8, clinic_name: 'عيادة أطفالنا' },
    ]);
    if (eDocs) console.error("Error inserting doctors:", eDocs);

    // 3. Insert admin into admins table
    const { error: eAdmins } = await supabase.from('admins').upsert([
        { id: admin1_id, full_name: 'أحمد عبدالله', email: 'admin@telemed.com', avatar_url: null }
    ]);
    if (eAdmins) console.error("Error inserting admin:", eAdmins);

    console.log("Seed complete. Check for errors above.");
}

seed();
