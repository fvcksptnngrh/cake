import { fallbackProducts } from '../data/products.ts'
import { fallbackSite } from '../config/site.ts'
import { supabase } from './supabase'

export const FALLBACK_GALLERY = [
  { id: 'fallback-gallery-1', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85', alt_text: 'Fresh loaves on a wooden table', sort_order: 1 },
  { id: 'fallback-gallery-2', image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85', alt_text: 'Croissants cooling on a tray', sort_order: 2 },
  { id: 'fallback-gallery-3', image_url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=85', alt_text: 'A warm pastry with coffee', sort_order: 3 },
  { id: 'fallback-gallery-4', image_url: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=900&q=85', alt_text: 'Berries and cake on a table', sort_order: 4 },
]

export async function fetchProducts() {
  if (!supabase) return fallbackProducts
  const { data, error } = await supabase.from('products').select('*').order('sort_order', { ascending: true })
  return error || !data?.length ? fallbackProducts : data
}

export async function fetchGallery() {
  if (!supabase) return FALLBACK_GALLERY
  const { data, error } = await supabase.from('gallery_images').select('*').order('sort_order', { ascending: true })
  return error || !data?.length ? FALLBACK_GALLERY : data
}

export async function fetchSiteSettings() {
  if (!supabase) return fallbackSite
  const { data, error } = await supabase.from('site_settings').select('*').limit(1).maybeSingle()
  return error || !data ? fallbackSite : { ...fallbackSite, ...data }
}

export function createWhatsAppUrl(number, message) {
  const cleanNumber = String(number || fallbackSite.whatsapp_number).replace(/\D/g, '')
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message || fallbackSite.whatsapp_custom_message)}`
}

export async function processImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please choose a JPG, PNG, or WebP image.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5MB or smaller.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.84))
  if (!blob) throw new Error('Could not process this image.')
  return new File([blob], `${file.name.replace(/\.[^/.]+$/, '')}.webp`, { type: 'image/webp' })
}

export async function uploadImage(file, folder) {
  const filePath = `${folder}/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`
  const { error } = await supabase.storage.from('bakery-images').upload(filePath, file, { contentType: 'image/webp', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('bakery-images').getPublicUrl(filePath)
  return data.publicUrl
}
