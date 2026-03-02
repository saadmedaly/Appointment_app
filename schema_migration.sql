-- 1. Create Admins table
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Modify Doctors table to include profile fields
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS consultation_fee INTEGER DEFAULT 150;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS experience_years INTEGER DEFAULT 1;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;

-- 3. Migrate data from current users table to admins and doctors
-- Migrate admins
INSERT INTO public.admins (id, full_name, email, avatar_url, created_at)
SELECT id, full_name, email, avatar_url, created_at FROM public.users WHERE role IN ('admin', 'administrator', 'مطور') 
ON CONFLICT (id) DO NOTHING;

-- Populate missing doctors profile fields by looking at the users table
UPDATE public.doctors d
SET 
    full_name = u.full_name,
    email = u.email,
    avatar_url = u.avatar_url,
    created_at = u.created_at
FROM public.users u
WHERE d.id = u.id AND u.role = 'doctor';

-- Insert doctors from users table who weren't yet in the doctors table
INSERT INTO public.doctors (id, full_name, email, avatar_url, created_at, specialty)
SELECT u.id, u.full_name, u.email, u.avatar_url, u.created_at, 'عام'
FROM public.users u
LEFT JOIN public.doctors d ON d.id = u.id
WHERE u.role = 'doctor' AND d.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- 4. Re-link foreign keys so they point to the correct tables
-- Fix foreign keys for appointments
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_doctor_id_fkey;
ALTER TABLE public.appointments ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;

-- Fix foreign keys for reviews
ALTER TABLE public.reviews DROP CONSTRAINT IF EXISTS reviews_doctor_id_fkey;
ALTER TABLE public.reviews ADD CONSTRAINT reviews_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;

-- Fix foreign keys for medical_reports
ALTER TABLE public.medical_reports DROP CONSTRAINT IF EXISTS medical_reports_doctor_id_fkey;
ALTER TABLE public.medical_reports ADD CONSTRAINT medical_reports_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;

-- Messages can be sent between any roles, so point them to auth.users instead of public.users
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_sender_id_fkey;
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_receiver_id_fkey;
ALTER TABLE public.messages ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.messages ADD CONSTRAINT messages_receiver_id_fkey FOREIGN KEY (receiver_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 5. Delete doctors and admins from users table
DELETE FROM public.users WHERE role != 'patient';

-- 6. Clean up: (Optional) Remove the role column as the users table now only contains patients
ALTER TABLE public.users DROP COLUMN IF EXISTS role;
