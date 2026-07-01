import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Supabase env vars ma-lqawch. Copie .env.example l .env w 3mmarha b les valeurs dyal projet Supabase dyalek.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
