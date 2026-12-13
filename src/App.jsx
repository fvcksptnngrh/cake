import React, { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, CircleUserRound, Instagram, LogOut, MapPin, Menu, MessageCircle, Minus, MoveDown, MoveUp, PackageOpen, Plus, Save, Settings2, ShoppingBag, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { adminAuth, hasSupabase, supabase } from './lib/supabase'
import { createWhatsAppUrl, fetchGallery, fetchProducts, fetchSiteSettings, FALLBACK_GALLERY, uploadImage, processImage } from './lib/api'
import { fallbackProducts } from './data/products.ts'
import { fallbackSite } from './config/site.ts'

const money = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0).replace('Rp', 'Rp ')
const fallbackImage = fallbackSite.hero_image_url
const handleImageError = (event) => {
  if (event.currentTarget.dataset.fallbackApplied) return
  event.currentTarget.dataset.fallbackApplied = 'true'
  event.currentTarget.src = fallbackImage
}

function usePublicData() {
  const [data, setData] = useState({ products: fallbackProducts, gallery: FALLBACK_GALLERY, site: fallbackSite })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([fetchProducts(), fetchGallery(), fetchSiteSettings()]).then(([products, gallery, site]) => {
      if (active) setData({ products, gallery, site })
    }).catch(() => {
      if (active) setData({ products: fallbackProducts, gallery: FALLBACK_GALLERY, site: fallbackSite })
    }).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  return { ...data, loading }
}

function App() {
  return <Routes>
    <Route path="/" element={<PublicSite />} />
    <Route path="/admin/*" element={<AdminRoute />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}

function PublicSite() {
  const { products, gallery, site, loading } = usePublicData()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [language, setLanguage] = useState('id')
  const featured = products.filter((product) => product.is_available !== false && product.is_featured).slice(0, 3)
  const menu = products.filter((product) => product.is_available !== false)
  const heroImage = site.hero_image_url || fallbackSite.hero_image_url
  const waUrl = createWhatsAppUrl(site.whatsapp_number, site.whatsapp_custom_message)
  const customCakeUrl = createWhatsAppUrl(site.whatsapp_number, language === 'id'
    ? 'Halo Maisie! Saya ingin konsultasi custom cake untuk acara saya.'
    : 'Hi Maisie! I would like to enquire about a custom cake for my celebration.')
  const copy = language === 'id' ? {
    navMenu: 'Menu harian', navCustom: 'Custom cake', navStory: 'Cerita kami', navVisit: 'Lokasi', navOrder: 'Pesan sekarang',
    heroEyebrow: 'Toko kue kecil, momen besar', heroHeadline: 'Kebahagiaan,\ndipanggang setiap hari.', heroSubtext: 'Roti, pastry, dan cake dibuat dalam batch kecil di Jakarta. Untuk hadiah kecil, sarapan pelan, dan perayaan besar.',
    heroPrimary: 'Lihat menu', heroSecondary: 'Chat untuk pesan', heroSticker: <>Dibuat<br /><em>dengan cinta</em></>, heroCaption: 'Hangat dari oven, siap dibagikan',
    marquee: ['DIBUAT DENGAN TANGAN', 'UNTUK SETIAP PERAYAAN', 'JAKARTA'],
    menuEyebrow: 'Dari oven hari ini', menuTitle: <>Favorit<br /><em>di meja.</em></>, menuText: 'Menu kami berubah mengikuti musim, pasar, dan ide manis yang muncul sejak pagi.', menuLink: 'Tanya yang fresh hari ini', productTag: 'Pilihan Maisie', productOrder: 'Pesan ini',
    customEyebrow: 'Maisie custom cake studio', customTitle: <>Kue ulang tahun<br /><em>punya cerita.</em></>, customText: 'Mulai dari warna, rasa, sampai detail kecil di atasnya. Ceritakan momenmu, kami bantu mengubahnya menjadi cake yang terasa personal.', customCta: 'Konsultasi custom cake', customNote: 'Pesan minimal 3 hari sebelumnya', customSteps: ['Pilih ukuran & rasa', 'Kirim inspirasi', 'Rayakan dengan manis'], customBadge: 'Made for your moment',
    storyEyebrow: 'Dibuat dengan sabar', storyTitle: 'Kami memanggang untuk momen di antaranya.', storyText: 'Maisie dimulai dari oven pinjaman dan keyakinan bahwa hal baik layak dibuat pelan-pelan. Sampai hari ini, kami masih mencampur, melipat, memproof, dan memanggang dalam batch kecil.',
    visitEyebrow: 'Mampir sebentar', visitTitle: <>Temui kami<br /><em>di lingkunganmu.</em></>, visitOpen: 'Buka untuk pagi yang baik', directions: 'Lihat arah', reserve: 'Pesan satu kotak', footer: 'Dibuat pelan, dibagikan dengan senang.', footerOrder: 'WhatsApp kami', languageLabel: 'Bahasa'
  } : {
    navMenu: 'Daily menu', navCustom: 'Custom cakes', navStory: 'Our story', navVisit: 'Visit us', navOrder: 'Order now',
    heroEyebrow: 'Small bakery, big moments', heroHeadline: site.hero_headline || fallbackSite.hero_headline, heroSubtext: site.hero_subtext || fallbackSite.hero_subtext,
    heroPrimary: "See what's baking", heroSecondary: 'Chat to order', heroSticker: <>Made<br /><em>with love</em></>, heroCaption: 'Warm from the oven, ready to share',
    marquee: ['MADE BY HAND', 'MADE FOR EVERY CELEBRATION', 'JAKARTA'],
    menuEyebrow: 'Fresh from the oven', menuTitle: <>The good stuff<br /><em>on the counter.</em></>, menuText: 'Our menu changes with the weather, the market, and whatever sweet idea arrives before sunrise.', menuLink: "Ask what's fresh today", productTag: 'Maisie pick', productOrder: 'Order this',
    customEyebrow: 'Maisie custom cake studio', customTitle: <>Birthday cakes<br /><em>with a story.</em></>, customText: 'From the flavour to the tiniest detail on top, tell us about your moment and we will turn it into a cake that feels entirely yours.', customCta: 'Plan a custom cake', customNote: 'Please order at least 3 days ahead', customSteps: ['Choose size & flavour', 'Share your inspiration', 'Celebrate sweetly'], customBadge: 'Made for your moment',
    storyEyebrow: 'Made with patience', storyTitle: site.about_title || fallbackSite.about_title, storyText: site.about_text || fallbackSite.about_text,
    visitEyebrow: 'Come by for a while', visitTitle: <>Find us<br /><em>in the neighbourhood.</em></>, visitOpen: 'Open for good mornings', directions: 'Get directions', reserve: 'Reserve a box', footer: 'Made slowly, shared gladly.', footerOrder: 'WhatsApp us', languageLabel: 'Language'
  }

  useEffect(() => {
    document.title = language === 'id' ? 'Maisie - Toko kue Jakarta' : 'Maisie - Small-batch bakery'
    document.querySelector('meta[name="robots"]')?.remove()
  }, [language])

  return <div className="public-shell">
    <a className="skip-link" href="#top">Skip to content</a>
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Maisie home">MAISIE<span>.</span></a>
      <nav className={`site-nav ${mobileOpen ? 'is-open' : ''}`}>
        <a href="#menu" onClick={() => setMobileOpen(false)}>{copy.navMenu}</a>
        <a href="#custom-cakes" onClick={() => setMobileOpen(false)}>{copy.navCustom}</a>
        <a href="#story" onClick={() => setMobileOpen(false)}>{copy.navStory}</a>
        <a href="#visit" onClick={() => setMobileOpen(false)}>{copy.navVisit}</a>
        <a className="nav-order" href={waUrl} target="_blank" rel="noreferrer" onClick={() => setMobileOpen(false)}><MessageCircle size={16} /> {copy.navOrder}</a>
      </nav>
      <div className="header-tools"><span className="language-label">{copy.languageLabel}</span><div className="language-switcher" role="group" aria-label="Choose language"><button className={language === 'id' ? 'is-active' : ''} onClick={() => setLanguage('id')}>ID</button><span>/</span><button className={language === 'en' ? 'is-active' : ''} onClick={() => setLanguage('en')}>EN</button></div></div>
      <button className="icon-button mobile-menu" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle menu"><Menu size={21} /></button>
    </header>

    <main id="top">
      <section className="hero-section page-grid">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={14} /> {copy.heroEyebrow}</p>
          <h1>{copy.heroHeadline}</h1>
          <p className="hero-subtext">{copy.heroSubtext}</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#menu">{copy.heroPrimary} <ArrowRight size={17} /></a>
            <a className="text-link" href={waUrl} target="_blank" rel="noreferrer">{copy.heroSecondary} <ArrowRight size={15} /></a>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-image" src={heroImage} alt="Fresh pastries from Maisie" fetchPriority="high" onError={handleImageError} />
          <div className="hero-sticker">{copy.heroSticker}</div>
          <div className="hero-caption"><span>01</span><span>{copy.heroCaption}</span></div>
        </div>
      </section>

      <section className="marquee-band" aria-label="Maisie values"><div className="marquee-track">{[...copy.marquee, ...copy.marquee].map((item, index) => <React.Fragment key={`${item}-${index}`}><span>{item}</span><i>✦</i></React.Fragment>)}</div></section>

      <section className="menu-section page-grid" id="menu">
        <div className="section-intro">
          <p className="eyebrow">{copy.menuEyebrow}</p>
          <h2>{copy.menuTitle}</h2>
          <p>{copy.menuText}</p>
          <a className="text-link" href={waUrl} target="_blank" rel="noreferrer">{copy.menuLink} <ArrowRight size={15} /></a>
        </div>
        <div className="product-grid">
          {(loading ? fallbackProducts.slice(0, 3) : featured.length ? featured : menu.slice(0, 3)).map((product, index) => <ProductCard key={product.id || index} product={product} copy={copy} waUrl={createWhatsAppUrl(site.whatsapp_number, language === 'id' ? `Halo Maisie! Saya ingin memesan ${product.name}.` : `Hi Maisie! I would like to order ${product.name}.`)} />)}
        </div>
      </section>

      <section className="custom-cake-section page-grid" id="custom-cakes">
        <div className="custom-cake-visual"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=88" alt={language === 'id' ? 'Kue ulang tahun custom dengan hiasan buah' : 'Custom birthday cake decorated with fruit'} loading="lazy" onError={handleImageError} /><span className="custom-cake-stamp">{copy.customBadge}</span><span className="custom-cake-number">02 / 04</span></div>
        <div className="custom-cake-copy"><p className="eyebrow"><Sparkles size={14} /> {copy.customEyebrow}</p><h2>{copy.customTitle}</h2><p>{copy.customText}</p><a className="button button-dark" href={customCakeUrl} target="_blank" rel="noreferrer">{copy.customCta} <ArrowRight size={17} /></a><p className="custom-cake-note">{copy.customNote}</p><div className="custom-cake-steps">{copy.customSteps.map((step, index) => <div className="custom-cake-step" key={step}><span>0{index + 1}</span><strong>{step}</strong></div>)}</div></div>
      </section>

      <section className="gallery-strip" aria-label="Inside Maisie">
        {gallery.slice(0, 4).map((image, index) => <div className={`gallery-tile gallery-tile-${index + 1}`} key={image.id || image.image_url}><img src={image.image_url} alt={image.alt_text || 'Inside Maisie bakery'} loading="lazy" onError={handleImageError} /></div>)}
      </section>

      <section className="story-section page-grid" id="story">
        <div className="story-image-wrap"><img className="story-image" src={gallery[1]?.image_url || fallbackSite.hero_image_url} alt={gallery[1]?.alt_text || 'A glimpse inside Maisie bakery'} loading="lazy" onError={handleImageError} /><span className="vertical-note">EST. 2021 · JAKARTA</span></div>
        <div className="story-copy">
          <p className="eyebrow">{copy.storyEyebrow}</p>
          <h2>{copy.storyTitle}</h2>
          <p>{copy.storyText}</p>
          <div className="signature">m<span>.</span></div>
        </div>
      </section>

      <section className="visit-section page-grid" id="visit">
        <div><p className="eyebrow">{copy.visitEyebrow}</p><h2>{copy.visitTitle}</h2></div>
        <div className="visit-details">
          <div className="detail-row"><MapPin size={19} /><div><strong>{site.address || fallbackSite.address}</strong><a className="text-link" href={site.maps_url || fallbackSite.maps_url} target="_blank" rel="noreferrer">{copy.directions} <ArrowRight size={15} /></a></div></div>
          <div className="detail-row"><CircleUserRound size={19} /><div><strong>{copy.visitOpen}</strong><span>{formatHours(site.opening_hours || fallbackSite.opening_hours, language)}</span></div></div>
          <a className="button button-outline" href={waUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {copy.reserve}</a>
        </div>
      </section>
    </main>

    <a className="mobile-whatsapp" href={waUrl} target="_blank" rel="noreferrer"><MessageCircle size={18} /> <span>{language === 'id' ? 'Pesan lewat WhatsApp' : 'Order via WhatsApp'}</span></a>

    <footer className="site-footer"><a className="wordmark" href="#top">MAISIE<span>.</span></a><p>{copy.footer}</p><div className="footer-links"><a href={site.instagram_url || fallbackSite.instagram_url} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a><a href={waUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {copy.footerOrder}</a></div></footer>
  </div>
}

function ProductCard({ product, waUrl, copy }) {
  return <article className="product-card">
    <div className="product-photo"><img src={product.image_url} alt={product.name} loading="lazy" onError={handleImageError} /><span className="product-number">0{(product.sort_order || 1)}</span>{product.is_featured && <span className="product-tag">{copy.productTag}</span>}</div>
    <div className="product-meta"><div><h3>{product.name}</h3><p>{product.description}</p></div><strong>{money(product.price)}</strong></div>
    <a href={waUrl} target="_blank" rel="noreferrer" className="card-order">{copy.productOrder} <ArrowRight size={15} /></a>
  </article>
}

function formatHours(hours, language = 'en') {
  if (!hours) return language === 'id' ? 'Sel-Min · 08:00-16:00' : 'Tue-Sun · 08:00-16:00'
  if (typeof hours === 'string') return hours
  const dayNames = language === 'id' ? { monday: 'Sen', tuesday: 'Sel', wednesday: 'Rab', thursday: 'Kam', friday: 'Jum', saturday: 'Sab', sunday: 'Min' } : { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' }
  const closed = language === 'id' ? 'Tutup' : 'Closed'
  return Object.entries(hours).map(([day, value]) => `${dayNames[day] || day} ${typeof value === 'string' ? value : value?.open ? `${value.open}-${value.close}` : closed}`).join(' · ')
}

function AdminRoute() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(hasSupabase)

  useEffect(() => {
    document.title = 'Maisie Admin'
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
    robots.content = 'noindex, nofollow'
    return () => robots?.remove()
  }, [])

  useEffect(() => {
    if (!supabase) { setChecking(false); return undefined }
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) { setSession(data.session); setChecking(false) } })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => { active = false; listener?.subscription.unsubscribe() }
  }, [])

  if (checking) return <div className="admin-loading"><div className="spinner" /> Checking your session…</div>
  if (!session) return <AdminLogin />
  return <AdminDashboard session={session} />
}

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const login = async (event) => {
    event.preventDefault(); setError('')
    if (!supabase) { setError('Add your Supabase credentials to .env to sign in.'); return }
    setLoading(true)
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError(authError.message)
    else navigate('/admin')
    setLoading(false)
  }

  return <div className="admin-auth-shell"><div className="admin-auth-art"><div className="auth-art-copy"><span className="wordmark">MAISIE<span>.</span></span><h1>The good stuff,<br /><em>behind the scenes.</em></h1><p>A quiet corner to keep the counter moving.</p></div><div className="auth-art-stamp">BAKED<br />WITH CARE</div></div><div className="admin-login-panel"><a className="wordmark dark-wordmark" href="/">MAISIE<span>.</span></a><div className="login-heading"><p className="eyebrow">Admin workspace</p><h2>Welcome back.</h2><p>Sign in to shape what’s on the counter today.</p></div>{!hasSupabase && <div className="inline-alert">Supabase is not configured yet. Add <code>.env</code> from <code>.env.example</code> to enable sign in.</div>}{error && <div className="inline-alert error">{error}</div>}<form onSubmit={login} className="admin-form"><label>Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@maisie.bakery" /></label><label>Password<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" /></label><button className="button button-dark full-width" disabled={loading || !hasSupabase}>{loading ? <><span className="button-spinner" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}</button></form><a className="back-home" href="/">← Back to the storefront</a></div></div>
}

function AdminDashboard({ session }) {
  const [tab, setTab] = useState('products')
  const [toast, setToast] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const navigate = useNavigate()

  const notify = (message, type = 'success') => { setToast({ message, type }); window.setTimeout(() => setToast(null), 3200) }
  const refresh = () => setRefreshKey((value) => value + 1)
  const logout = async () => { await adminAuth.signOut(); navigate('/admin') }

  return <div className="admin-shell"><a className="skip-link" href="#admin-main">Skip to content</a><aside className="admin-sidebar"><a className="wordmark dark-wordmark" href="/">MAISIE<span>.</span></a><div className="admin-sidebar-label">Workspace</div><nav className="admin-nav"><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}><ShoppingBag size={17} /> Products</button><button className={tab === 'gallery' ? 'active' : ''} onClick={() => setTab('gallery')}><Sparkles size={17} /> Gallery</button><button className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}><Settings2 size={17} /> Site settings</button></nav><div className="sidebar-footer"><a href="/" target="_blank" rel="noreferrer">View storefront <ArrowRight size={15} /></a><button onClick={logout}><LogOut size={16} /> Sign out</button></div></aside><main id="admin-main" className="admin-main"><header className="admin-topbar"><div><p className="eyebrow">Good morning, Maisie</p><h1>{tab === 'products' ? 'Your counter' : tab === 'gallery' ? 'The gallery' : 'Site settings'}</h1></div><div className="admin-user"><span>{session.user.email}</span><span className="avatar">{session.user.email?.slice(0, 1).toUpperCase()}</span></div></header>{tab === 'products' && <ProductsPanel key={`products-${refreshKey}`} notify={notify} refresh={refresh} />}{tab === 'gallery' && <GalleryPanel key={`gallery-${refreshKey}`} notify={notify} refresh={refresh} />}{tab === 'settings' && <SettingsPanel key={`settings-${refreshKey}`} notify={notify} />}</main>{toast && <div className={`toast ${toast.type}`}><span>{toast.type === 'success' ? '✓' : '!'}</span>{toast.message}</div>}</div>
}

function ProductsPanel({ notify, refresh }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadProducts() }, [])
  const loadProducts = async () => { setLoading(true); const { data, error: fetchError } = await supabase.from('products').select('*').order('sort_order', { ascending: true }); if (fetchError) setError(fetchError.message); else setProducts(data || []); setLoading(false) }
  const save = async (form) => { setSaving(true); let imageUrl = form.image_url; try { if (form.file) imageUrl = await uploadImage(form.file, 'products'); const payload = { name: form.name, description: form.description, price: Number(form.price), category: form.category, image_url: imageUrl, is_available: form.is_available, is_featured: form.is_featured, sort_order: Number(form.sort_order) }; const result = form.id ? await supabase.from('products').update(payload).eq('id', form.id) : await supabase.from('products').insert(payload); if (result.error) throw result.error; notify(form.id ? 'Product updated.' : 'Product added.'); setEditor(null); refresh() } catch (saveError) { notify(saveError.message, 'error') } finally { setSaving(false) } }
  const update = async (id, changes, successMessage) => { const { error: updateError } = await supabase.from('products').update(changes).eq('id', id); if (updateError) notify(updateError.message, 'error'); else { notify(successMessage); refresh() } }
  const remove = async (product) => { if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return; const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id); if (deleteError) notify(deleteError.message, 'error'); else { notify('Product deleted.'); refresh() } }
  const move = async (index, direction) => { const nextIndex = index + direction; if (nextIndex < 0 || nextIndex >= products.length) return; const current = products[index]; const next = products[nextIndex]; await Promise.all([supabase.from('products').update({ sort_order: next.sort_order }).eq('id', current.id), supabase.from('products').update({ sort_order: current.sort_order }).eq('id', next.id)]); refresh() }

  if (loading) return <PanelLoading />
  return <div className="admin-content"><div className="panel-toolbar"><div><p className="muted">{products.length} items in the current menu</p></div><button className="button button-dark" onClick={() => setEditor({ ...blankProduct(products.length) })}><Plus size={17} /> Add product</button></div>{error && <div className="inline-alert error">{error}</div>}<div className="admin-list product-admin-list">{products.length === 0 ? <EmptyState icon={<PackageOpen size={28} />} title="Your counter is empty" text="Add your first product to make it appear in the storefront." action={<button className="button button-dark" onClick={() => setEditor({ ...blankProduct(0) })}>Add a product <Plus size={16} /></button>} /> : products.map((product, index) => <div className="admin-product-row" key={product.id}><div className="drag-controls"><button onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move product up"><MoveUp size={15} /></button><button onClick={() => move(index, 1)} disabled={index === products.length - 1} aria-label="Move product down"><MoveDown size={15} /></button></div><img src={product.image_url} alt="" loading="lazy" onError={handleImageError} /><div className="admin-product-info"><div className="admin-product-name"><h3>{product.name}</h3>{product.is_featured && <span className="mini-tag">Featured</span>}</div><p>{product.category || 'Uncategorised'} · {money(product.price)}</p></div><button className={`status-pill ${product.is_available ? 'available' : 'sold-out'}`} onClick={() => update(product.id, { is_available: !product.is_available }, product.is_available ? 'Marked as sold out.' : 'Back on the menu.')}>{product.is_available ? 'Available' : 'Sold out'}</button><div className="row-actions"><button onClick={() => setEditor({ ...product })} aria-label={`Edit ${product.name}`}><Settings2 size={17} /></button><button className="danger-action" onClick={() => remove(product)} aria-label={`Delete ${product.name}`}><Trash2 size={17} /></button></div></div>)}</div>{editor && <ProductEditor initial={editor} saving={saving} onClose={() => setEditor(null)} onSave={save} />}</div>
}

const blankProduct = (count) => ({ name: '', description: '', price: '', category: 'Pastry', image_url: '', is_available: true, is_featured: count === 0, sort_order: count + 1, file: null })

function ProductEditor({ initial, saving, onClose, onSave }) {
  const [form, setForm] = useState(initial)
  const [preview, setPreview] = useState(initial.image_url)
  const [validation, setValidation] = useState('')
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const chooseImage = async (event) => { const file = event.target.files?.[0]; if (!file) return; try { const processed = await processImage(file); change('file', processed); setPreview(URL.createObjectURL(processed)); setValidation('') } catch (error) { setValidation(error.message) } }
  const submit = (event) => { event.preventDefault(); if (!form.name || !form.description || !form.price || !form.image_url && !form.file) { setValidation('Name, description, price, and an image are required.'); return } onSave(form) }
  return <div className="modal-backdrop" role="presentation"><div className="editor-modal"><div className="modal-header"><div><p className="eyebrow">{form.id ? 'Edit product' : 'New product'}</p><h2>{form.id ? form.name : 'Add to the counter'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close editor"><X size={19} /></button></div><form onSubmit={submit} className="admin-form editor-form"><div className="editor-grid"><div><label>Product image<div className="image-upload"><div className="upload-preview">{preview ? <img src={preview} alt="Product preview" /> : <div><Upload size={21} /><span>WebP, JPG, or PNG<br />up to 5MB</span></div>}</div><input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} /><span className="upload-label"><Upload size={15} /> Choose image</span></div></label></div><div className="form-fields"><label>Name<input required value={form.name} onChange={(event) => change('name', event.target.value)} placeholder="e.g. Sea salt croissant" /></label><label>Description<textarea required rows="3" value={form.description} onChange={(event) => change('description', event.target.value)} placeholder="A short, appetite-making description" /></label><div className="form-row"><label>Price (Rupiah)<input required type="number" min="0" value={form.price} onChange={(event) => change('price', event.target.value)} placeholder="38000" /></label><label>Category<input value={form.category} onChange={(event) => change('category', event.target.value)} placeholder="Pastry" /></label></div><div className="check-grid"><label className="check-label"><input type="checkbox" checked={form.is_available} onChange={(event) => change('is_available', event.target.checked)} /> Available</label><label className="check-label"><input type="checkbox" checked={form.is_featured} onChange={(event) => change('is_featured', event.target.checked)} /> Featured pick</label></div></div></div>{validation && <div className="inline-alert error">{validation}</div>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-dark" disabled={saving}>{saving ? 'Saving…' : <><Save size={16} /> Save product</>}</button></div></form></div></div>
}

function GalleryPanel({ notify, refresh }) {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [altText, setAltText] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { supabase.from('gallery_images').select('*').order('sort_order').then(({ data }) => { setImages(data || []); setLoading(false) }) }, [])
  const choose = async (event) => { const picked = event.target.files?.[0]; if (!picked) return; try { const processed = await processImage(picked); setFile(processed); setPreview(URL.createObjectURL(processed)) } catch (error) { notify(error.message, 'error') } }
  const add = async (event) => { event.preventDefault(); if (!file) return notify('Choose an image first.', 'error'); setSaving(true); try { const imageUrl = await uploadImage(file, 'gallery'); const { error } = await supabase.from('gallery_images').insert({ image_url: imageUrl, alt_text: altText, sort_order: images.length + 1 }); if (error) throw error; notify('Gallery image added.'); setFile(null); setPreview(''); setAltText(''); refresh() } catch (error) { notify(error.message, 'error') } finally { setSaving(false) } }
  const remove = async (image) => { if (!window.confirm('Delete this gallery image?')) return; const { error } = await supabase.from('gallery_images').delete().eq('id', image.id); if (error) notify(error.message, 'error'); else { notify('Image deleted.'); refresh() } }
  const move = async (index, direction) => { const nextIndex = index + direction; if (nextIndex < 0 || nextIndex >= images.length) return; const current = images[index]; const next = images[nextIndex]; await Promise.all([supabase.from('gallery_images').update({ sort_order: next.sort_order }).eq('id', current.id), supabase.from('gallery_images').update({ sort_order: current.sort_order }).eq('id', next.id)]); notify('Gallery order updated.'); refresh() }
  if (loading) return <PanelLoading />
  return <div className="admin-content"><div className="panel-toolbar"><div><p className="muted">A visual diary of the bakery.</p></div></div><div className="gallery-admin-layout"><form className="gallery-upload-card" onSubmit={add}><p className="eyebrow">Add a frame</p><h2>Keep the mood going.</h2><div className="image-upload gallery-uploader"><div className="upload-preview">{preview ? <img src={preview} alt="Gallery preview" /> : <div><Upload size={21} /><span>WebP, JPG, or PNG<br />up to 5MB</span></div>}</div><input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} /><span className="upload-label"><Upload size={15} /> Choose image</span></div><label>Alt text<input value={altText} onChange={(event) => setAltText(event.target.value)} placeholder="Describe the image" /></label><button className="button button-dark full-width" disabled={saving}>{saving ? 'Uploading…' : <><Plus size={17} /> Add to gallery</>}</button></form><div className="admin-gallery-grid">{images.length === 0 ? <EmptyState icon={<Sparkles size={28} />} title="No gallery images yet" text="Add a few glimpses of the bakery to bring the storefront to life." /> : images.map((image, index) => <div className="admin-gallery-card" key={image.id}><img src={image.image_url} alt={image.alt_text || ''} loading="lazy" onError={handleImageError} /><div className="gallery-card-foot"><span>0{index + 1}</span><div className="gallery-card-actions"><button onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move gallery image up"><MoveUp size={15} /></button><button onClick={() => move(index, 1)} disabled={index === images.length - 1} aria-label="Move gallery image down"><MoveDown size={15} /></button><button className="danger-action" onClick={() => remove(image)} aria-label="Delete gallery image"><Trash2 size={16} /></button></div></div></div>)}</div></div></div>
}

function SettingsPanel({ notify }) {
  const [form, setForm] = useState(fallbackSite)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  useEffect(() => { supabase.from('site_settings').select('*').limit(1).maybeSingle().then(({ data }) => { if (data) setForm(data); setLoading(false) }) }, [])
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const changeHour = (day, key, value) => setForm((current) => ({ ...current, opening_hours: { ...current.opening_hours, [day]: { ...(current.opening_hours?.[day] || {}), [key]: value } } }))
  const save = async (event) => { event.preventDefault(); setSaving(true); const { error } = await supabase.from('site_settings').upsert({ id: form.id || '00000000-0000-0000-0000-000000000001', whatsapp_number: form.whatsapp_number, whatsapp_custom_message: form.whatsapp_custom_message, address: form.address, maps_url: form.maps_url, opening_hours: form.opening_hours, instagram_url: form.instagram_url, hero_headline: form.hero_headline, hero_subtext: form.hero_subtext, hero_image_url: form.hero_image_url, about_title: form.about_title, about_text: form.about_text }); if (error) notify(error.message, 'error'); else notify('Site settings saved.'); setSaving(false) }
  if (loading) return <PanelLoading />
  return <div className="admin-content"><form className="settings-form admin-form" onSubmit={save}><div className="settings-section"><div className="settings-section-heading"><p className="eyebrow">Contact & visit</p><h2>Make it easy to find you.</h2></div><div className="settings-grid"><label>WhatsApp number<input value={form.whatsapp_number || ''} onChange={(event) => change('whatsapp_number', event.target.value)} placeholder="628123456789" /></label><label>Instagram URL<input type="url" value={form.instagram_url || ''} onChange={(event) => change('instagram_url', event.target.value)} placeholder="https://instagram.com/maisie.bakery" /></label><label className="wide-field">WhatsApp custom message<input value={form.whatsapp_custom_message || ''} onChange={(event) => change('whatsapp_custom_message', event.target.value)} placeholder="Hi Maisie! I'd like to order…" /></label><label className="wide-field">Address<textarea rows="2" value={form.address || ''} onChange={(event) => change('address', event.target.value)} /></label><label className="wide-field">Google Maps URL<input type="url" value={form.maps_url || ''} onChange={(event) => change('maps_url', event.target.value)} /></label></div><div className="hours-grid"><p className="field-heading">Opening hours</p>{['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => <div className="hours-row" key={day}><span>{day}</span><input value={form.opening_hours?.[day]?.open || ''} onChange={(event) => changeHour(day, 'open', event.target.value)} placeholder="08:00" /><span>to</span><input value={form.opening_hours?.[day]?.close || ''} onChange={(event) => changeHour(day, 'close', event.target.value)} placeholder="16:00" /></div>)}</div></div><div className="settings-section"><div className="settings-section-heading"><p className="eyebrow">Storefront copy</p><h2>Set the tone.</h2></div><div className="settings-grid"><label className="wide-field">Hero headline<input value={form.hero_headline || ''} onChange={(event) => change('hero_headline', event.target.value)} /></label><label className="wide-field">Hero subtext<textarea rows="3" value={form.hero_subtext || ''} onChange={(event) => change('hero_subtext', event.target.value)} /></label><label className="wide-field">Hero image URL<input type="url" value={form.hero_image_url || ''} onChange={(event) => change('hero_image_url', event.target.value)} /></label><label>About title<input value={form.about_title || ''} onChange={(event) => change('about_title', event.target.value)} /></label><label>About text<textarea rows="5" value={form.about_text || ''} onChange={(event) => change('about_text', event.target.value)} /></label></div></div><div className="settings-actions"><button className="button button-dark" disabled={saving}>{saving ? 'Saving…' : <><Save size={17} /> Save settings</>}</button></div></form></div>
}

function PanelLoading() { return <div className="panel-loading"><div className="spinner" /><span>Loading your workspace…</span></div> }
function EmptyState({ icon, title, text, action }) { return <div className="empty-state">{icon}<h2>{title}</h2><p>{text}</p>{action}</div> }

export default App
