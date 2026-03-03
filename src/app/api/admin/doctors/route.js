import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request) {
    try {
        const body = await request.json();
        const { fullName, email, password, specialty, city, consultation_fee, experience_years, bio } = body;

        // 1. Create User in Auth
        // Note: In a real production app, you'd use the admin API with service role 
        // to avoid session issues and confirmation emails. 
        // Here we use signUp which is available with anon key.
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: 'doctor'
                }
            }
        });

        if (authError) {
            return NextResponse.json({ success: false, error: authError.message }, { status: 400 });
        }

        const userId = authData.user?.id;
        if (!userId) {
            return NextResponse.json({ success: false, error: 'تعذر إنشاء حساب المستخدم' }, { status: 400 });
        }

        // 2. Insert into Doctors table
        const { error: insertError } = await supabase.from('doctors').insert([{
            id: userId,
            full_name: fullName,
            email: email,
            specialty,
            city,
            consultation_fee: parseInt(consultation_fee) || 150,
            experience_years: parseInt(experience_years) || 1,
            bio: bio || ''
        }]);

        if (insertError) {
            console.error("Doctor Insert error", insertError);
            return NextResponse.json({ success: false, error: `فشل حفظ بيانات الطبيب: ${insertError.message}` }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            message: 'تم إضافة الطبيب بنجاح'
        }, { status: 201 });

    } catch (error) {
        console.error("Admin Add Doctor error:", error);
        return NextResponse.json(
            { success: false, error: 'حدث خطأ داخلي أثناء إضافة الطبيب' },
            { status: 500 }
        );
    }
}
