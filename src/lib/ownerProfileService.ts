import { createClient } from '@/lib/supabase'

export type OwnerProfile = {
  email: string
  full_name: string
  phone: string
  title: string
  currency: string
}

export async function getOwnerProfile(email: string): Promise<OwnerProfile> {
  const supabase = createClient()
  const cleanEmail = email.trim().toLowerCase()

  const { data } = await supabase
    .from('owner_profiles')
    .select('*')
    .eq('email', cleanEmail)
    .single()

  if (data) {
    return {
      email: data.email,
      full_name: data.full_name || '',
      phone: data.phone || '',
      title: data.title || 'Owner & Head Chef',
      currency: data.currency || 'DKK',
    }
  }

  return {
    email: cleanEmail,
    full_name: '',
    phone: '',
    title: 'Owner & Head Chef',
    currency: 'DKK',
  }
}

export async function saveOwnerProfile(profile: OwnerProfile): Promise<string | null> {
  const supabase = createClient()
  const cleanEmail = profile.email.trim().toLowerCase()

  const { error } = await supabase.from('owner_profiles').upsert({
    email: cleanEmail,
    full_name: profile.full_name.trim(),
    phone: profile.phone.trim(),
    title: profile.title.trim() || 'Owner & Head Chef',
    currency: profile.currency || 'DKK',
    updated_at: new Date().toISOString(),
  })

  return error ? error.message : null
}
