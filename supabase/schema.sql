-- Maisie Bakery: Supabase schema, policies, storage, and seed data
-- Run this entire file in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  image_url text not null,
  category text not null default 'Pastry',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.site_settings (
  id uuid primary key default '00000000-0000-0000-0000-000000000001',
  whatsapp_number text not null default '',
  whatsapp_custom_message text not null default '',
  address text not null default '',
  maps_url text not null default '',
  opening_hours jsonb not null default '{}'::jsonb,
  instagram_url text not null default '',
  hero_headline text not null default '',
  hero_subtext text not null default '',
  hero_image_url text not null default '',
  about_title text not null default '',
  about_text text not null default '',
  constraint site_settings_single_row check (id = '00000000-0000-0000-0000-000000000001')
);

alter table public.products enable row level security;
alter table public.gallery_images enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "public can read products" on public.products;
create policy "public can read products" on public.products for select using (true);
drop policy if exists "admin can insert products" on public.products;
create policy "admin can insert products" on public.products for insert to authenticated with check (true);
drop policy if exists "admin can update products" on public.products;
create policy "admin can update products" on public.products for update to authenticated using (true) with check (true);
drop policy if exists "admin can delete products" on public.products;
create policy "admin can delete products" on public.products for delete to authenticated using (true);

drop policy if exists "public can read gallery" on public.gallery_images;
create policy "public can read gallery" on public.gallery_images for select using (true);
drop policy if exists "admin can insert gallery" on public.gallery_images;
create policy "admin can insert gallery" on public.gallery_images for insert to authenticated with check (true);
drop policy if exists "admin can update gallery" on public.gallery_images;
create policy "admin can update gallery" on public.gallery_images for update to authenticated using (true) with check (true);
drop policy if exists "admin can delete gallery" on public.gallery_images;
create policy "admin can delete gallery" on public.gallery_images for delete to authenticated using (true);

drop policy if exists "public can read settings" on public.site_settings;
create policy "public can read settings" on public.site_settings for select using (true);
drop policy if exists "admin can insert settings" on public.site_settings;
create policy "admin can insert settings" on public.site_settings for insert to authenticated with check (true);
drop policy if exists "admin can update settings" on public.site_settings;
create policy "admin can update settings" on public.site_settings for update to authenticated using (true) with check (true);
drop policy if exists "admin can delete settings" on public.site_settings;
create policy "admin can delete settings" on public.site_settings for delete to authenticated using (true);

insert into storage.buckets (id, name, public)
values ('bakery-images', 'bakery-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public can view bakery images" on storage.objects;
create policy "public can view bakery images" on storage.objects for select using (bucket_id = 'bakery-images');
drop policy if exists "authenticated can upload bakery images" on storage.objects;
create policy "authenticated can upload bakery images" on storage.objects for insert to authenticated with check (bucket_id = 'bakery-images');
drop policy if exists "authenticated can update bakery images" on storage.objects;
create policy "authenticated can update bakery images" on storage.objects for update to authenticated using (bucket_id = 'bakery-images') with check (bucket_id = 'bakery-images');
drop policy if exists "authenticated can delete bakery images" on storage.objects;
create policy "authenticated can delete bakery images" on storage.objects for delete to authenticated using (bucket_id = 'bakery-images');

insert into public.products (name, description, price, image_url, category, is_available, is_featured, sort_order)
values
  ('Sea Salt Croissant', 'Butter-laminated, shatteringly crisp, with a soft salted centre.', 28000, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85', 'Pastry', true, true, 1),
  ('Strawberry Cloud Cake', 'Vanilla sponge, whipped cream, and the sweetest berries we can find.', 58000, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1000&q=85', 'Cake', true, true, 2),
  ('Dark Chocolate Cookie', 'Deep cocoa, molten middle, a little flaky sea salt on top.', 24000, 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=85', 'Cookie', true, true, 3),
  ('Cinnamon Morning Bun', 'Slow-fermented dough, brown sugar, cinnamon, and orange zest.', 32000, 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=1000&q=85', 'Pastry', true, false, 4),
  ('Sourdough Loaf', 'A crackly crust and a lively, chewy crumb for the breakfast table.', 46000, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85', 'Bread', true, false, 5),
  ('Lemon Olive Oil Cake', 'Bright, tender, and finished with a cloud of crème fraîche.', 52000, 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1000&q=85', 'Cake', true, false, 6);

insert into public.site_settings (id, whatsapp_number, whatsapp_custom_message, address, maps_url, opening_hours, instagram_url, hero_headline, hero_subtext, hero_image_url, about_title, about_text)
values (
  '00000000-0000-0000-0000-000000000001',
  '628123456789',
  'Hi Maisie! I would like to ask about today’s bakes.',
  'Jl. Kemang Raya No. 12, Jakarta Selatan',
  'https://maps.google.com/?q=Kemang+Raya+Jakarta',
  '{"monday":{"open":"08:00","close":"16:00"},"tuesday":{"open":"08:00","close":"16:00"},"wednesday":{"open":"08:00","close":"16:00"},"thursday":{"open":"08:00","close":"16:00"},"friday":{"open":"08:00","close":"16:00"},"saturday":{"open":"08:00","close":"16:00"},"sunday":{"open":"08:00","close":"14:00"}}'::jsonb,
  'https://instagram.com/',
  'A little joy, baked daily.',
  'Small-batch bread, pastries, and cakes made slowly in the heart of Jakarta. Come early, stay awhile.',
  'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1600&q=90',
  'We bake for the in-between moments.',
  'Maisie started with a borrowed oven and a belief that the best things are worth taking your time over. Today, we still mix, fold, proof, and bake in small batches — so every loaf and pastry gets the attention it deserves.'
)
on conflict (id) do update set whatsapp_number = excluded.whatsapp_number, whatsapp_custom_message = excluded.whatsapp_custom_message, address = excluded.address, maps_url = excluded.maps_url, opening_hours = excluded.opening_hours, instagram_url = excluded.instagram_url, hero_headline = excluded.hero_headline, hero_subtext = excluded.hero_subtext, hero_image_url = excluded.hero_image_url, about_title = excluded.about_title, about_text = excluded.about_text;

insert into public.gallery_images (image_url, alt_text, sort_order)
values
  ('https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85', 'Fresh loaves on a wooden table', 1),
  ('https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85', 'Croissants cooling on a tray', 2),
  ('https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=85', 'A warm pastry with coffee', 3),
  ('https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=900&q=85', 'Berries and cake on a table', 4);
