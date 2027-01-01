import { createClient } from '@/lib/core/supabase'

export type OwnerProfile = {
  email: string
  full_name: string
  phone: string
  title: string
  currency: string
  avatar_url: string
  company_name: string
  vat_number: string
  billing_address: string
  billing_email: string
  daily_digest: boolean
}

export async function getOwnerProfile(email: string): Promise<OwnerProfile> {
  const supabase = createClient()
  const cleanEmail = email.trim().toLowerCase()

  const { data } = await supabase
    .from('owner_profiles')
    .select('*')
    .eq('email', cleanEmail)
    .maybeSingle()

  return {
    email: cleanEmail,
    full_name: data?.full_name || '',
    phone: data?.phone || '',
    title: data?.title || 'Owner & Head Chef',
    currency: data?.currency || 'DKK',
    avatar_url: data?.avatar_url || '',
    company_name: data?.company_name || '',
    vat_number: data?.vat_number || '',
    billing_address: data?.billing_address || '',
    billing_email: data?.billing_email || cleanEmail,
    daily_digest: data?.daily_digest ?? true,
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
    avatar_url: profile.avatar_url || '',
    company_name: profile.company_name.trim(),
    vat_number: profile.vat_number.trim().toUpperCase(),
    billing_address: profile.billing_address.trim(),
    billing_email: profile.billing_email.trim().toLowerCase() || cleanEmail,
    daily_digest: profile.daily_digest,
    updated_at: new Date().toISOString(),
  })

  return error ? error.message : null
}

export async function uploadProfileAvatar(
  email: string,
  file: File
): Promise<{ url?: string; error?: string }> {
  if (!file.type.startsWith('image/')) {
    return { error: 'Please select a valid image file (JPG, PNG, or WebP).' }
  }
  if (file.size > 3 * 1024 * 1024) {
    return { error: 'Image must be smaller than 3 MB.' }
  }

  const supabase = createClient()
  const ext = file.name.split('.').pop() || 'jpg'
  const safeName = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')
  const filePath = `${safeName}_${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true })

  if (uploadError) {
    return { error: uploadError.message }
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
  return { url: data.publicUrl }
}

export async function updateAccountPassword(newPassword: string): Promise<string | null> {
  if (newPassword.length < 6) {
    return 'Password must be at least 6 characters.'
  }

  const supabase = createClient()
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  return error ? error.message : null
}

export async function sendPasswordResetLink(email: string): Promise<string | null> {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return 'Please enter a valid email address.'
  }

  const supabase = createClient()
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo,
  })
  return error ? error.message : null
}
