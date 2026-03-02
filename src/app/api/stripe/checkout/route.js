import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
    try {
        const { doctorId, patientId, amount, doctorName, appointmentTime } = await req.json();

        // Create a Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'eur', // Changed to EUR for better regional standards
                        product_data: {
                            name: `استشارة طبية - ${doctorName}`,
                            description: `رقم الطبيب: ${doctorId}`,
                        },
                        unit_amount: Math.round(amount * 100), // convert to cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${req.headers.get('origin')}/appointment-confirmation?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${req.headers.get('origin')}/booking?doctor=${doctorId}`,
            metadata: {
                doctorId,
                patientId,
                appointmentTime,
            },
        });

        return NextResponse.json({ id: session.id, url: session.url });
    } catch (err) {
        console.error("Stripe Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
