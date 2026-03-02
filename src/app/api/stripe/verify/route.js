import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
        return NextResponse.json({ error: "No session ID provided" }, { status: 400 });
    }

    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status === 'paid') {
            const { doctorId, patientId, appointmentTime } = session.metadata;

            // Check if appointment already exists to avoid duplicates
            const { data: existing } = await supabase
                .from('appointments')
                .select('id')
                .eq('doctor_id', doctorId)
                .eq('patient_id', patientId)
                .eq('appointment_time', appointmentTime)
                .single();

            if (existing) {
                return NextResponse.json({ success: true, appointmentId: existing.id });
            }

            // Create appointment
            const { data, error } = await supabase.from('appointments').insert([{
                doctor_id: doctorId,
                patient_id: patientId,
                appointment_time: appointmentTime,
                status: 'confirmed',
                reason: 'استشارة طبية بعد الدفع عبر Stripe',
                payment_amount: session.amount_total / 100,
                payment_id: session.id,
                currency: session.currency?.toUpperCase() || 'MRU'
            }]).select().single();

            if (error) throw error;

            return NextResponse.json({ success: true, appointmentId: data.id });
        } else {
            return NextResponse.json({ success: false, error: "Payment not completed" });
        }
    } catch (err) {
        console.error("Verification Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
