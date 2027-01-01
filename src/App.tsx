import { useEffect, useRef, useState } from 'react'
import storeCatalogue from './store-catalogue.json'

type IconName = 'home' | 'grid' | 'user' | 'bolt' | 'bag' | 'search' | 'arrow' | 'back' | 'plus' | 'minus' | 'close' | 'oil' | 'atta' | 'check' | 'chevron' | 'store' | 'filter' | 'pin' | 'photo' | 'dairy' | 'care'

const paths: Record<IconName, React.ReactNode> = {
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8z"/>,
  bag: <><path d="M5 7h14l2 14H3L5 7z"/><path d="M9 10V6a3 3 0 1 1 6 0v4"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.2"/><path d="m16 16 4 4"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  oil: <><path d="M10 3h4v4l3 3v9c0 1-1 2-2 2H9c-1 0-2-1-2-2v-9l3-3V3Z" fill="currentColor" fillOpacity=".15"/><path d="M10 5h4m-7 8h10m-7 4h4"/></>,
  atta: <><path d="M12 21V7m0 8c-4 0-6-2-6-5 4 0 6 2 6 5Zm0 3c4 0 6-2 6-5-4 0-6 2-6 5Zm0-6c4 0 6-2 6-5-4 0-6 2-6 5Zm0-4c-2-3-2-4 0-6 2 2 2 3 0 6Z" fill="currentColor" fillOpacity=".16"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  store: <><path d="M3 10 5 4h14l2 6M3 10v2a3 3 0 0 0 4.5 2.6A3 3 0 0 0 12 14a3 3 0 0 0 4.5.6A3 3 0 0 0 21 12v-2H3Zm2 5v6h14v-6m-9 6v-4h4v4"/><path d="M9 4l-1 6m7-6 1 6"/></>,
  filter: <><path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  photo: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 4-4 3 3 4-5 5 5"/></>,
  dairy: <><path d="M7 7l3-4h6l2 4v14H6V7h12m-5 0v14m0-14 3-4"/><path d="M8 12h3m-3 3h3"/></>,
  care: <><rect x="7" y="10" width="10" height="11" rx="2"/><path d="M10 10V3h4v7m-4 5h4"/></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const categories = [
  { id: 'staples', icon: 'atta', name: 'Staples', tint: '#edf2e9', tone: '#315342' },
  { id: 'oils', icon: 'oil', name: 'Cooking Oils', tint: '#f7f0df', tone: '#70551c' },
  { id: 'dairy', icon: 'dairy', name: 'Dairy', tint: '#f5efe4', tone: '#745227' },
  { id: 'care', icon: 'care', name: 'Personal Care', tint: '#f3ece9', tone: '#774f49' },
  { id: 'snacks', icon: 'atta', name: 'Snacks & Sweets', tint: '#f7f0df', tone: '#70551c' },
  { id: 'beverages', icon: 'dairy', name: 'Tea & Drinks', tint: '#edf2e9', tone: '#315342' },
  { id: 'household', icon: 'care', name: 'Home Care', tint: '#edf2e9', tone: '#315342' },
  { id: 'beauty', icon: 'care', name: 'Beauty', tint: '#f3ece9', tone: '#774f49' },
  { id: 'pantry', icon: 'atta', name: 'Pantry', tint: '#f7f0df', tone: '#70551c' },
  { id: 'wellness', icon: 'dairy', name: 'Wellness', tint: '#f5efe4', tone: '#745227' },
] as const

type Category = typeof categories[number]['id']
type Unit = 'g' | 'kg' | 'ml' | 'L' | 'pieces' | 'PCS' | 'BOX' | 'LADI' | 'PKT' | 'Dozen' | 'CASE' | 'SET'
type SellingUnit = 'PCS' | 'BOX' | 'LADI' | 'PKT' | 'Dozen' | 'CASE' | 'SET'
type Pack = { id: string; amount?: number; unit?: Unit; sellingUnit?: SellingUnit; sellingUnitId?: string; piecesPerCarton?: number; sizeLabel?: string; packingText?: string; shade?: string; mrp: number | null; price: number | null; wholesale: number | null; image?: string; driveId?: string; referencePrice?: { label: string; amount: number }; mrpSource?: { url?: string; label: string; note: string; kind?: 'verified' | 'estimated' } }
type Product = { id: string; category: Category; name: string; brand: string; description: string; featured: string; packs: Pack[]; source?: 'drive'; status?: 'published' | 'draft'; excelRow?: number; photoStatus?: string; photoNote?: string; metadata?: Record<string, unknown> }

function mrpLabel(pack: Pack) { return pack.mrpSource?.kind === 'estimated' ? 'Estimated MRP' : 'MRP' }

function variant(id: string, amount: number, unit: Unit, mrp: number, price: number, wholesale: number, extras?: Pick<Pack, 'shade' | 'image'>): Pack {
  return { id, amount, unit, mrp, price, wholesale, ...extras }
}

const importedProducts = storeCatalogue as Product[]
// Local catalogue preview intentionally includes drafts so all imported records can be inspected.
const products = importedProducts
const featuredProducts = importedProducts.filter(item => item.packs.some(pack => pack.image))
const homeCategories = ['snacks', 'beverages', 'household', 'beauty'].flatMap(id => categories.filter(item => item.id === id))
const brands = Array.from(new Set(products.map(item => item.brand))).sort()
const companies = [{ id: 'hul', name: 'HUL' }, { id: 'pitaara', name: 'Pitaara' }, { id: 'other', name: 'Other brands' }] as const
const pitaaraRanges = [
  { id: 'namkeen', name: 'Namkeen' },
  { id: 'chipseez', name: 'Chipseez' },
  { id: 'mithaas', name: 'Mithaas' },
  { id: 'masteez', name: 'Masteez' },
  { id: 'other', name: 'Other Pitaara packs' },
] as const
type Company = typeof companies[number]['id']
type PitaaraRange = typeof pitaaraRanges[number]['id']
type BrandOption = { id: string; name: string; item: Product; pack: Pack }
const units: { id: Unit; name: string }[] = [{ id: 'g', name: 'Grams (g)' }, { id: 'kg', name: 'Kilograms (kg)' }, { id: 'ml', name: 'Millilitres (ml)' }, { id: 'L', name: 'Litres (L)' }, { id: 'pieces', name: 'Pieces' }]
type Filters = { category: Category | 'all'; company: Company | 'all'; brand: string; range: PitaaraRange | 'all'; unit: Unit | 'all' }
const emptyFilters: Filters = { category: 'all', company: 'all', brand: 'all', range: 'all', unit: 'all' }
const money = (value: number) => `₹${value.toLocaleString('en-IN')}`
const priceLabel = (value: number | null) => value === null || value <= 0 ? 'Unconfirmed' : money(value)
const defaultPack = (product: Product) => product.packs.find(pack => pack.id === product.featured) ?? product.packs[0]
const packSize = ({ amount, unit, sizeLabel }: Pack) => sizeLabel ?? (amount && unit && unit !== 'pieces' ? `${amount} ${unit}` : '')
const packLabel = (pack: Pack) => pack.shade ? `${packSize(pack)} · ${pack.shade}` : packSize(pack)
const sellingUnitValue = (pack: Pack): SellingUnit | undefined => pack.sellingUnit ?? (['PCS', 'BOX', 'LADI', 'PKT', 'Dozen', 'CASE', 'SET'].includes(String(pack.unit)) ? pack.unit as SellingUnit : undefined)
const sellingUnitLabel = (pack: Pack) => ({ PCS: 'piece', BOX: 'BOX', LADI: 'LADI', PKT: 'PKT', Dozen: 'Dozen', CASE: 'CASE', SET: 'SET' } as Record<string, string>)[String(sellingUnitValue(pack) ?? '')] ?? 'selling unit'
const sellingUnitQuantityLabel = (pack: Pack) => ({ PCS: 'Pcs.', BOX: 'BOX', LADI: 'LADI', PKT: 'PKT', Dozen: 'Dozen', CASE: 'CASE', SET: 'SET' } as Record<string, string>)[String(sellingUnitValue(pack) ?? '')] ?? 'selling units'
const fold = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const normalisePackSearch = (value: string) => fold(value).replace(/(\d)\s*(kg|ml|g|l)\b/g, '$1 $2')
const hulBrands = new Set(['Active','BRU','Brooke','Cinthol','Clear','Closeup','Comfort','Dove','Fair','Glow','Hamam','Harpic','Lakme','Lifebuoy','Liril','Lizol','Lux','Pepsodent','Pond\'s','Ponds','Rin','Sunsilk','Surf','TRESemme','Vaseline','Vim','Wheel','Clinic','Indulekha','Love Beauty & Planet','Simple','Pears','Domex','Knorr','Kissan','Lipton'])
const companyOf = (item: Product): Company => item.brand.toLowerCase() === 'pitaara' ? 'pitaara' : (item.source === 'drive' || hulBrands.has(item.brand)) ? 'hul' : 'other'

function packSizes(item: Product) {
  const order: Record<string, number> = { g: 0, kg: 0, ml: 1, L: 1, pieces: 2 }
  const unique = new Map(item.packs.map(pack => [packSize(pack), pack]))
  return [...unique.entries()].sort(([aSize, a], [bSize, b]) => {
    const aGroup = a.unit ? order[a.unit] : 3
    const bGroup = b.unit ? order[b.unit] : 3
    const total = (size: string, pack: Pack) => {
      const multiplier = Number(/^(\d+)\s*[×x]\s*/.exec(size)?.[1] ?? 1)
      return (pack.amount ?? 0) * (pack.unit === 'kg' || pack.unit === 'L' ? 1000 : 1) * multiplier
    }
    return aGroup - bGroup || total(aSize, a) - total(bSize, b) || aSize.localeCompare(bSize, 'en-IN', { numeric: true })
  }).map(([label, pack]) => ({ label, known: pack.unit !== undefined }))
}

const sizesByProduct = new Map(products.map(item => [item.id, packSizes(item)]))

function pitaaraRangeOf(item: Product, pack: Pack): PitaaraRange {
  if (/^Chipseez\b/i.test(item.name)) return 'chipseez'
  if (/^Masteez\b/i.test(item.name)) return 'masteez'
  // P0001–P0032 retain the Namkeen, Chipseez and Mithaas folders from the photo import.
  const number = Number(/^P(\d+)$/.exec(pack.id)?.[1])
  if (number <= 23) return 'namkeen'
  if (number <= 26) return 'chipseez'
  if (number <= 32) return 'mithaas'
  return 'other'
}

const brandOptions: Record<Company, BrandOption[]> = (() => {
  const hul = new Map<string, BrandOption>()
  const pitaara = new Map<PitaaraRange, BrandOption>()
  const other = new Map<string, BrandOption>()
  for (const item of importedProducts) {
    for (const pack of item.packs) {
      if (companyOf(item) === 'hul') {
        if (!hul.has(item.brand)) hul.set(item.brand, { id: item.brand, name: item.brand, item, pack })
      } else if (companyOf(item) === 'pitaara') {
        const range = pitaaraRangeOf(item, pack)
        const name = pitaaraRanges.find(option => option.id === range)?.name ?? 'Other Pitaara packs'
        if (!pitaara.has(range)) pitaara.set(range, { id: range, name, item, pack })
      } else if (!other.has(item.brand)) other.set(item.brand,{id:item.brand,name:item.brand,item,pack})
    }
  }
  return {
    hul: [...hul.values()].sort((a, b) => a.name.localeCompare(b.name)),
    pitaara: pitaaraRanges.flatMap(({ id }) => { const cover = pitaara.get(id); return cover ? [cover] : [] }),
    other: [...other.values()].sort((a,b)=>a.name.localeCompare(b.name)),
  }
})()
const companyCovers = {
  hul: featuredProducts.find(item => companyOf(item) === 'hul'),
  pitaara: featuredProducts.find(item => companyOf(item) === 'pitaara'),
  other: featuredProducts.find(item => companyOf(item) === 'other'),
}
const pageSize = 24
function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record).sort().map(key => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'undefined'
}
const variants = products.flatMap(item => {
  const first = defaultPack(item)
  const company = companyOf(item)
  return [first, ...item.packs.filter(pack => pack !== first)].map(pack => {
    const range = company === 'pitaara' ? pitaaraRangeOf(item, pack) : undefined
    const groupText = company === 'hul' ? 'HUL Hindustan Unilever' : pitaaraRanges.find(option => option.id === range)?.name ?? ''
    return { item, pack, company, range, text: normalisePackSearch(`${item.brand} ${item.name} ${packLabel(pack)} ${pack.id} ${groupText} ${categories.find(c => c.id === item.category)?.name}`) }
  })
}).sort((a, b) => Number(Boolean(b.item.source)) - Number(Boolean(a.item.source))
  || Number(Boolean(b.item.source && b.pack.image)) - Number(Boolean(a.item.source && a.pack.image)))
function syncRemoteCatalogue(remoteProducts: Product[], replace = false) {
  if (replace) importedProducts.splice(0, importedProducts.length)
  for (const incoming of remoteProducts) {
    const metadata = incoming.metadata ?? {}
    const normalized: Product = {
      ...incoming,
      featured: incoming.featured || String(metadata.featured ?? incoming.packs?.[0]?.id ?? ''),
      description: incoming.description || String(metadata.description ?? ''),
      photoStatus: incoming.photoStatus || String(metadata.photoStatus ?? ''),
      photoNote: incoming.photoNote || String(metadata.photoNote ?? ''),
      excelRow: incoming.excelRow ?? (Number(metadata.excelRow) || undefined),
    }
    const existing = importedProducts.find(item => item.id === normalized.id)
    if (existing) Object.assign(existing, normalized)
    else importedProducts.push(normalized)
  }
  featuredProducts.splice(0, featuredProducts.length, ...products.filter(item => item.packs.some(pack => pack.image)))
  brands.splice(0, brands.length, ...Array.from(new Set(products.map(item => item.brand))).sort())
  sizesByProduct.clear()
  for (const item of products) sizesByProduct.set(item.id, packSizes(item))
  const rebuiltVariants = products.flatMap(item => {
    const first = defaultPack(item)
    const company = companyOf(item)
    return [first, ...item.packs.filter(pack => pack !== first)].map(pack => {
      const range = company === 'pitaara' ? pitaaraRangeOf(item, pack) : undefined
      const groupText = company === 'hul' ? 'HUL Hindustan Unilever' : pitaaraRanges.find(option => option.id === range)?.name ?? ''
      return { item, pack, company, range, text: normalisePackSearch(`${item.brand} ${item.name} ${packLabel(pack)} ${pack.id} ${groupText} ${categories.find(c => c.id === item.category)?.name}`) }
    })
  }).sort((a, b) => Number(Boolean(b.item.source)) - Number(Boolean(a.item.source)) || Number(Boolean(b.item.source && b.pack.image)) - Number(Boolean(a.item.source && a.pack.image)))
  variants.splice(0, variants.length, ...rebuiltVariants)
  const nextOptions: Record<Company, BrandOption[]> = { hul: [], pitaara: [], other: [] }
  const seenBrands: Record<Company, Set<string>> = { hul: new Set(), pitaara: new Set(), other: new Set() }
  for (const item of products) for (const pack of item.packs) {
    const company = companyOf(item)
    const key = company === 'pitaara' ? pitaaraRangeOf(item, pack) : item.brand
    const uniqueKey = String(key)
    if (seenBrands[company].has(uniqueKey)) continue
    seenBrands[company].add(uniqueKey)
    nextOptions[company].push({ id: company === 'pitaara' ? uniqueKey : item.brand, name: company === 'pitaara' ? pitaaraRanges.find(option => option.id === key)?.name ?? 'Other Pitaara packs' : item.brand, item, pack })
  }
  nextOptions.hul.sort((a, b) => a.name.localeCompare(b.name))
  nextOptions.other.sort((a, b) => a.name.localeCompare(b.name))
  nextOptions.pitaara = pitaaraRanges.flatMap(range => { const match = nextOptions.pitaara.find(option => option.id === range.id); return match ? [match] : [] })
  for (const company of companies) brandOptions[company.id].splice(0, brandOptions[company.id].length, ...nextOptions[company.id])
  companyCovers.hul = featuredProducts.find(item => companyOf(item) === 'hul')
  companyCovers.pitaara = featuredProducts.find(item => companyOf(item) === 'pitaara')
  companyCovers.other = featuredProducts.find(item => companyOf(item) === 'other')
}

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-brand px-4 text-sm font-semibold text-white hover:bg-[#333333] disabled:cursor-not-allowed disabled:bg-sage disabled:text-muted'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-[#c6c8b9] bg-stock px-4 text-sm font-semibold text-brand hover:bg-sage'
const lineButton = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline underline-offset-4'
const heading = 'font-display text-[30px] leading-[1.08] font-semibold tracking-[-0.025em] sm:text-[38px]'
const sectionHeading = 'flex items-center gap-2 font-display text-[21px] leading-tight font-semibold tracking-[-0.02em] text-brand before:h-px before:w-3.5 before:shrink-0 before:bg-stamp'

function ProductPhoto({ product, pack, className = '', compact = false, brandThumbnail = false }: { product: Product; pack: Pack; className?: string; compact?: boolean; brandThumbnail?: boolean }) {
  const [failed, setFailed] = useState<string[]>([])
  const src = [
    pack.image ? (pack.image.startsWith('/') || pack.image.startsWith('data:image/') || /^https?:\/\//i.test(pack.image) ? pack.image : `/products/${pack.image}.webp`) : undefined,
    brandThumbnail ? `/brand-photos/${pack.id}.webp` : undefined,
    pack.driveId ? `https://lh3.googleusercontent.com/d/${pack.driveId}=w480` : undefined,
  ].find(url => url && !failed.includes(url))
  return <div className={`flex items-center justify-center overflow-hidden bg-paper ${className}`}>
    {src ? <img key={src} src={src} loading={pack.image ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(previous => [...previous, src])} alt={`${product.brand} ${product.name}, ${packLabel(pack)}`} className={`h-full w-full object-contain mix-blend-multiply ${compact ? 'p-1.5' : 'p-3 sm:p-4'}`}/>
      : <span className="flex flex-col items-center justify-center gap-0.5 px-0.5 text-center font-semibold text-muted"><Icon name="photo" size={compact ? 15 : 22}/><span className={compact ? 'text-[12px] leading-tight' : 'text-sm leading-tight'}>{compact ? 'No photo' : 'Photo unavailable'}</span></span>}
  </div>
}

type Page = 'home' | 'catalogue' | 'profile' | 'product' | 'admin'
type Rate = 'wholesale'
type Choice = { product: Product; pack: Pack; rate: Rate; quantity: number }
type CartLine = Choice & { key: string }
const sellingUnitId = (pack: Pack) => String(pack.sellingUnitId ?? `${pack.id}:selling`)
const cartKey = ({ product, pack, rate }: Choice) => `${product.id}-${pack.id}-${sellingUnitId(pack)}-${rate}`
const customerStorageKey = (phone: string) => { const digits = phone.replace(/\D/g, ''); return digits.length >= 10 && digits.length <= 13 ? digits : 'guest' }
// The admin's Rate field is the single customer-facing selling price.
const selectedPrice = (pack: Pack, _rate: Rate) => pack.price
const unitPrice = ({ pack, rate }: Choice) => selectedPrice(pack, rate) ?? 0
const navItems = [{ page: 'home', label: 'Home', icon: 'home' }, { page: 'catalogue', label: 'Catalogue', icon: 'grid' }, { page: 'profile', label: 'Profile', icon: 'user' }] as const

type AdminCustomerProfile = { id: string; customer_name: string; phone: string; address: string; created_at: string }
type AdminOrder = { id: string; customer_name: string; phone: string; address: string; items: { product: string; pack: string; unit?: string; quantity: number; price: number; lineTotal?: number }[]; total: number; status: string; payment_method?: string; invoice_no?: string | null; created_at: string }

function OrderInvoiceActions({ order, token, onAttached }: { order: AdminOrder; token: string; onAttached: () => void }) {
  const [invoiceNo, setInvoiceNo] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function attach(file?: File) {
    if (!file) return
    if (file.type !== 'application/pdf' || file.size > 7 * 1024 * 1024) { setMessage('Choose the issued PDF (maximum 7 MB).'); return }
    if (!invoiceNo.trim()) { setMessage('Enter the invoice number printed on the issued bill.'); return }
    setBusy(true); setMessage('')
    try {
      const encoded = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result.split(',')[1] ?? '') : reject(new Error('Could not read PDF')); reader.onerror = () => reject(new Error('Could not read PDF')); reader.readAsDataURL(file) })
      const response = await fetch(`${API_URL}/api/admin/orders/${order.id}/issued-pdf`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ invoiceNo: invoiceNo.trim(), pdfBase64: encoded }) })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error ?? 'Could not attach issued bill.')
      setMessage(`Issued bill ${body.invoice_no} attached.`); onAttached()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not attach issued bill.') }
    finally { setBusy(false) }
  }
  async function download() {
    setBusy(true); setMessage('')
    try {
      const response = await fetch(`${API_URL}/api/admin/orders/${order.id}/invoice.pdf`, { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) throw new Error('Could not download issued bill.')
      const url = URL.createObjectURL(await response.blob()); const link = document.createElement('a'); link.href = url; link.download = `invoice-${order.invoice_no}.pdf`; link.click(); URL.revokeObjectURL(url)
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not download issued bill.') }
    finally { setBusy(false) }
  }
  return <div className="mt-3 rounded border border-rule bg-paper p-3">
    {order.invoice_no ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">Issued bill: {order.invoice_no}</span><button type="button" disabled={busy} className={secondary} onClick={download}>Download / print bill</button></div> : <><p className="text-sm font-semibold">Invoice pending seller-issued bill</p><p className="mt-1 text-xs text-muted">Issue the final bill in BUSY, then attach that original PDF and its actual invoice number. No invoice or tax values are guessed.</p><div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr]"><input aria-label="Issued invoice number" placeholder="Actual invoice number" value={invoiceNo} onChange={event => setInvoiceNo(event.target.value)} className="min-h-10 rounded border border-rule px-2"/><input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={event => { void attach(event.target.files?.[0]); event.target.value = '' }} className="min-h-10 rounded border border-rule bg-white p-1"/></div></>}
    {message && <p role="status" className="mt-2 text-sm text-brand">{message}</p>}
  </div>
}

function AdminPanel({ token }: { token: string }) {
  const [tab, setTab] = useState<'products' | 'orders' | 'customers'>('products')
  const [catalogue, setCatalogue] = useState<Product[]>([])
  const [catalogueLoaded, setCatalogueLoaded] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [saved, setSaved] = useState(false)
  const [savingCatalogue, setSavingCatalogue] = useState(false)
  const [saveError, setSaveError] = useState('')
  const catalogueDirty = useRef(false)
  const dirtyProductIds = useRef(new Set<string>())
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [customers, setCustomers] = useState<AdminCustomerProfile[]>([])
  const [orderError, setOrderError] = useState('')
  const [customerError, setCustomerError] = useState('')
  async function refreshOrders() { try { const response = await fetch(`${API_URL}/api/admin/orders`, { headers: { Authorization: `Bearer ${token}` } }); if (!response.ok) throw new Error('Could not load orders'); setOrders(await response.json()); setOrderError('') } catch { setOrderError('Orders could not be loaded. Check the backend connection and refresh.') } }
  async function refreshCustomers() { try { const response = await fetch(`${API_URL}/api/admin/customer-profiles`, { headers: { Authorization: `Bearer ${token}` } }); if (!response.ok) throw new Error('Could not load customers'); setCustomers(await response.json()); setCustomerError('') } catch { setCustomerError('Customer profiles could not be loaded. Check the backend connection and refresh.') } }
  useEffect(() => { void refreshOrders(); void refreshCustomers(); const timer = window.setInterval(() => { void refreshOrders(); void refreshCustomers() }, 15000); fetch(`${API_URL}/api/admin/products`, {headers:{Authorization:`Bearer ${token}`}, cache:'no-store'}).then(async response => { if (!response.ok) throw new Error(`Catalogue load failed (${response.status})`); const data = await response.json(); if (!Array.isArray(data)) throw new Error('The backend returned an invalid catalogue.'); if (!catalogueDirty.current) setCatalogue(data) }).catch(error => { setSaveError(error instanceof Error ? error.message : 'Could not load the saved catalogue.') }).finally(() => setCatalogueLoaded(true)); return () => window.clearInterval(timer) }, [token])
  const [reviewFilter,setReviewFilter]=useState<'all'|'draft'|'published'>('all')
  const visible = catalogue.filter(item => (reviewFilter==='all'||(item.status??'draft')===reviewFilter) && `${item.brand} ${item.name}`.toLowerCase().includes(searchTerm.toLowerCase()))
  function updatePack(productId: string, packId: string, field: 'mrp' | 'price' | 'wholesale', value: string) {
    const number = value === '' ? null : Number(value)
    catalogueDirty.current = true
    dirtyProductIds.current.add(productId)
    setCatalogue(current => current.map(item => item.id !== productId ? item : { ...item, packs: item.packs.map(pack => pack.id !== packId ? pack : { ...pack, [field]: Number.isNaN(number) ? null : number }) }))
    setSaved(false)
  }
  async function saveCatalogue() {
    if (savingCatalogue) return
    setSavingCatalogue(true)
    setSaveError('')
    try {
      const changedProducts = catalogue.filter(item => dirtyProductIds.current.has(item.id))
      if (!changedProducts.length) {
        setSaveError('There are no unsaved catalogue changes.')
        return
      }
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 20000)
      let response: Response
      try { response = await fetch(`${API_URL}/api/admin/products`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(changedProducts), signal: controller.signal }) }
      finally { window.clearTimeout(timeout) }
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error ?? `Save failed (${response.status})`)
      if (body?.saved !== changedProducts.length) throw new Error(`Only ${body?.saved ?? 0} of ${changedProducts.length} changed products were saved.`)
      const verified = body.products
      if (!Array.isArray(verified) || verified.length !== changedProducts.length) throw new Error('The server saved the request but did not confirm every changed product.')
      const verifiedById = new Map<string, Product>(verified.map((item: Product) => [item.id, item]))
      const mismatch = changedProducts.find(item => {
        const persisted = verifiedById.get(item.id)
        return !persisted || persisted.name !== item.name || persisted.status !== item.status || stableJson(persisted.packs) !== stableJson(item.packs)
      })
      if (mismatch) throw new Error(`The server did not confirm the saved changes for “${mismatch.name}”.`)
      setCatalogue(current => current.map(item => verifiedById.get(item.id) ?? item))
      catalogueDirty.current = false
      dirtyProductIds.current.clear()
      setSaved(true)
    } catch (error) {
      setSaved(false)
      setSaveError(error instanceof DOMException && error.name === 'AbortError' ? 'Save timed out. Check the backend and try again.' : error instanceof Error ? error.message : 'Could not save changes.')
    } finally {
      setSavingCatalogue(false)
    }
  }
  function setAllProductsPublished(published: boolean) {
    catalogueDirty.current = true
    for (const item of catalogue) dirtyProductIds.current.add(item.id)
    setCatalogue(current => current.map(item => ({ ...item, status: published ? 'published' : 'draft' })))
    setSaved(false)
    setSaveError('')
  }
  return <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 lg:px-10 xl:px-12">
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-4"><div><p className="text-sm font-semibold uppercase tracking-[0.12em] text-stamp">Admin workspace</p><h1 className="mt-2"><img src="/branding/nr-wholesale.png" alt="NR Wholesale" className="w-56 rounded bg-black p-1" /></h1><p className="mt-1 text-sm text-muted">Manage prices and customer orders.</p></div><div className="flex flex-wrap gap-2">{([{ id: 'products', label: 'Products' }, { id: 'orders', label: 'Orders' }, { id: 'customers', label: 'Customers' }] as const).map(item => <button key={item.id} className={tab === item.id ? primary : secondary} onClick={() => setTab(item.id)}>{item.label}</button>)}</div></div>
    {tab === 'orders' ? <div className="mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className={sectionHeading}>Customer orders</h2><button className={secondary} onClick={() => { void refreshOrders() }}>Refresh orders</button></div>{orderError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{orderError}</p>}{orders.length ? <div className="mt-3 divide-y divide-rule border-y border-rule">{orders.map(order => <article key={order.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"><div><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><strong>Order {order.id}</strong><span className="text-sm text-muted">{new Date(order.created_at).toLocaleString()}</span></div><p className="mt-1 font-semibold">{order.customer_name}</p><p className="text-sm text-muted">Phone: <a className="underline" href={`tel:${order.phone}`}>{order.phone}</a></p><p className="text-sm text-muted">Delivery address: {order.address}</p><p className="mt-1 text-xs font-semibold uppercase text-stamp">Payment: {order.payment_method === 'cash_on_delivery' || !order.payment_method ? 'Cash on delivery' : order.payment_method}</p><ul className="mt-2 divide-y divide-rule rounded border border-rule bg-paper px-3">{(order.items ?? []).map((line, index) => <li key={`${order.id}-${index}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm"><span>{line.product}{line.pack ? ` - ${line.pack}` : ``} x {line.quantity} {line.unit || 'unit unconfirmed'}</span><span>{money(line.lineTotal ?? line.price * line.quantity)} ({money(line.price)} each)</span></li>)}</ul><p className="mt-2 font-bold">Order total: {money(order.total)}</p><OrderInvoiceActions order={order} token={token} onAttached={() => { void refreshOrders() }}/></div><label className="text-xs font-bold uppercase text-muted">Status<select value={order.status} onChange={async event => { const status = event.target.value; const response = await fetch(`${API_URL}/api/admin/orders/${order.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) }); if (response.ok) setOrders(current => current.map(item => item.id === order.id ? { ...item, status } : item)); else setOrderError('Could not update order status.') }} className="mt-1 min-h-11 w-full rounded border border-rule bg-white px-2 text-sm font-semibold text-brand"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></label></article>)}</div> : !orderError && <div className="mt-3 rounded-md border border-rule bg-paper p-5 text-sm text-muted">No customer orders yet.</div>}</div> : tab === 'customers' ? <div className="mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className={sectionHeading}>Saved customer profiles</h2><button className={secondary} onClick={() => { void refreshCustomers() }}>Refresh customers</button></div>{customerError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{customerError}</p>}{customers.length ? <div className="mt-3 divide-y divide-rule border-y border-rule">{customers.map(customer => <article key={customer.id} className="grid gap-1 py-4"><div className="flex flex-wrap items-center justify-between gap-2"><strong>{customer.customer_name}</strong><span className="text-xs text-muted">Saved {new Date(customer.created_at).toLocaleString()}</span></div><p className="text-sm text-muted">Phone: <a className="underline" href={`tel:${customer.phone}`}>{customer.phone}</a></p><p className="text-sm text-muted">Address: {customer.address}</p></article>)}</div> : !customerError && <div className="mt-3 rounded-md border border-rule bg-paper p-5 text-sm text-muted">No customer profiles have been submitted yet.</div>}</div> : <><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><h2 className={sectionHeading}>Catalogue · {catalogue.length}</h2><button className={primary} onClick={saveCatalogue} disabled={savingCatalogue} aria-busy={savingCatalogue}>{savingCatalogue ? 'Saving…' : saved ? 'Saved and verified' : 'Save catalogue changes'}</button></div>{saveError && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{saveError}</p>}<div className="mt-3 flex flex-wrap gap-2"><input className="min-h-11 min-w-48 flex-1 rounded-md border border-[#c5d2c7] px-3" placeholder="Search products" value={searchTerm} onChange={event => setSearchTerm(event.target.value)}/>{(['all','draft','published'] as const).map(status=><button key={status} className={reviewFilter===status?primary:secondary} onClick={()=>setReviewFilter(status)}>{status==='all'?'All':status==='draft'?'Needs review':'Published'}</button>)}<button className={secondary} onClick={()=>setAllProductsPublished(true)}>Publish all</button><button className={secondary} onClick={()=>setAllProductsPublished(false)}>Unpublish all</button></div><AdminAddProduct token={token} onCreated={item => { catalogueDirty.current=true; syncRemoteCatalogue([item]); setCatalogue(current => [...current, item]); setSaved(false) }} /><div className="mt-3 divide-y divide-rule border-y border-rule">{!catalogueLoaded ? <p className="mt-4 text-sm text-muted">Loading current catalogue and rates…</p> : visible.map(item => <article key={item.id} className="grid gap-3 py-4 sm:grid-cols-[88px_1fr]"><img src={item.packs[0]?.image} alt="" loading="lazy" className="h-24 w-22 rounded bg-white object-contain"/><div><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-medium text-stamp">{item.brand} · Serial {item.id}</p><input aria-label="Product name" value={item.name} onChange={e=>{catalogueDirty.current=true;dirtyProductIds.current.add(item.id);setSaved(false);setCatalogue(c=>c.map(p=>p.id===item.id?{...p,name:e.target.value}:p))}} className="min-h-10 w-full border-b border-rule font-semibold text-brand"/><p className="text-xs text-muted">{item.photoStatus} {item.photoNote}</p>{item.packs[0]?.mrpSource && <p className={`mt-1 text-xs ${item.packs[0].mrpSource.kind === 'estimated' ? 'font-semibold text-amber-800' : 'text-muted'}`}>{item.packs[0].mrpSource.kind === 'estimated' ? 'Estimated MRP | ' : 'MRP source | '}{item.packs[0].mrpSource.url ? <a href={item.packs[0].mrpSource.url} target="_blank" rel="noreferrer" className="underline">{item.packs[0].mrpSource.label}</a> : item.packs[0].mrpSource.label} | {item.packs[0].mrpSource.note}</p>}</div><button className={item.status==='published'?secondary:primary} onClick={()=>{catalogueDirty.current=true;dirtyProductIds.current.add(item.id);setSaved(false);setCatalogue(c=>c.map(p=>p.id===item.id?{...p,status:p.status==='published'?'draft':'published'}:p))}}>{item.status==='published'?'Unpublish':'Publish'}</button></div><div className="mt-2 grid gap-2">{item.packs.map(pack=><div key={pack.id} className="grid grid-cols-[minmax(0,1fr)_1fr_1fr] items-end gap-2 rounded border border-rule p-2"><span className="text-xs font-semibold text-muted">{pack.sizeLabel||pack.packingText||'Pack unspecified'}</span>{(['mrp','price'] as const).map(f=><label key={f} className="text-xs font-bold uppercase text-muted">{f==='price'?'Rate':'MRP'}<input type="number" min="0" step="0.01" value={pack[f]??''} onChange={e=>updatePack(item.id,pack.id,f,e.target.value)} className="mt-1 min-h-10 w-full rounded border border-rule px-2 text-sm text-brand"/></label>)}</div>)}</div></div></article>)}</div></>}
  </section>
}

type NewProductForm = { name: string; brand: string; category: Category; amount: string; unit: Unit; sellingUnit: SellingUnit; piecesPerCarton: string; mrp: string; rate: string; image: string }
const blankNewProduct: NewProductForm = { name: '', brand: '', category: 'pantry', amount: '', unit: 'g', sellingUnit: 'PCS', piecesPerCarton: '', mrp: '', rate: '', image: '' }

function AdminAddProduct({ token, onCreated }: { token: string; onCreated: (product: Product) => void }) {
  const [form, setForm] = useState(blankNewProduct)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  function change(field: keyof NewProductForm, value: string) { setForm(current => ({ ...current, [field]: value })); setMessage('') }
  function choosePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { setMessage('Choose an image file smaller than 5 MB.'); event.target.value = ''; return }
    const reader = new FileReader()
    reader.onload = () => { if (typeof reader.result === 'string') change('image', reader.result) }
    reader.onerror = () => setMessage('Could not read that image file.')
    reader.readAsDataURL(file)
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage('')
    try {
      const response = await fetch(`${API_URL}/api/admin/products`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...form, amount: Number(form.amount), piecesPerCarton: form.piecesPerCarton ? Number(form.piecesPerCarton) : null, mrp: Number(form.mrp), rate: Number(form.rate) }) })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error ?? `Could not add product (${response.status})`)
      onCreated(body as Product)
      setForm(blankNewProduct)
      setMessage('Product added to the catalogue and published.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not add product.') }
    finally { setSaving(false) }
  }
  return <details className="mt-4 rounded-lg border border-rule bg-white p-4"><summary className="cursor-pointer font-display text-lg font-semibold text-brand">Add a product</summary><form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm font-semibold text-brand">Product name<input required maxLength={160} value={form.name} onChange={event => change('name', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand">Brand<input required maxLength={100} value={form.brand} onChange={event => change('brand', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand">Category<select value={form.category} onChange={event => change('category', event.target.value)} className="min-h-11 rounded border border-rule bg-white px-3">{categories.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label><div className="grid grid-cols-[1fr_1fr] gap-2"><label className="grid gap-1 text-sm font-semibold text-brand">Pack quantity<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={event => change('amount', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand">Pack unit<select value={form.unit} onChange={event => change('unit', event.target.value)} className="min-h-11 rounded border border-rule bg-white px-2">{units.map(option => <option key={option.id} value={option.id}>{option.id}</option>)}</select></label></div><label className="grid gap-1 text-sm font-semibold text-brand">Selling unit<select value={form.sellingUnit} onChange={event => change('sellingUnit', event.target.value)} className="min-h-11 rounded border border-rule bg-white px-2">{(['PCS', 'BOX', 'LADI', 'PKT', 'Dozen', 'CASE', 'SET'] as SellingUnit[]).map(option => <option key={option} value={option}>{option === 'PCS' ? 'Pcs.' : option}</option>)}</select></label><label className="grid gap-1 text-sm font-semibold text-brand">Pieces per carton (optional)<input type="number" min="1" step="1" value={form.piecesPerCarton} onChange={event => change('piecesPerCarton', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand">MRP (₹)<input required type="number" min="0.01" step="0.01" value={form.mrp} onChange={event => change('mrp', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand">Selling rate (₹ / {form.sellingUnit === 'PCS' ? 'piece' : form.sellingUnit})<input required type="number" min="0.01" step="0.01" value={form.rate} onChange={event => change('rate', event.target.value)} className="min-h-11 rounded border border-rule px-3" /></label><label className="grid gap-1 text-sm font-semibold text-brand sm:col-span-2">Product photo<input required type="file" accept="image/*" onChange={choosePhoto} className="min-h-11 rounded border border-rule p-2" />{form.image && <img src={form.image} alt="New product preview" className="mt-2 h-32 w-32 rounded border border-rule bg-paper object-contain p-2" />}</label>{message && <p role="status" className="text-sm font-semibold text-brand sm:col-span-2">{message}</p>}<button disabled={saving || !form.image} type="submit" className={`${primary} sm:col-span-2`}>{saving ? 'Adding product...' : 'Add and publish product'}</button></form></details>
}

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:8787' : 'https://nanuramanukumar.onrender.com')
function BuyerInvoiceLink({ receipt }: { receipt: { id: string; access: string } }) {
  const [invoiceNo, setInvoiceNo] = useState<string | null>(null)
  useEffect(() => {
    if (invoiceNo) return
    let active = true
    let timer = 0
    const check = async () => {
      try {
        const response = await fetch(`${API_URL}/api/orders/${receipt.id}/invoice-status?access=${encodeURIComponent(receipt.access)}`, { cache: 'no-store' })
        const result = await response.json().catch(() => null)
        if (active && response.ok && result?.ready && result.invoiceNo) setInvoiceNo(String(result.invoiceNo))
      } catch { /* Keep the pending invoice status visible while the backend is unavailable. */ }
      if (active && !invoiceNo) timer = window.setTimeout(check, 15000)
    }
    void check()
    return () => { active = false; window.clearTimeout(timer) }
  }, [receipt.id, receipt.access, invoiceNo])
  if (!invoiceNo) return <span className="text-xs font-semibold">Bill pending</span>
  return <a className="underline" href={`${API_URL}/api/orders/${receipt.id}/invoice.pdf?access=${encodeURIComponent(receipt.access)}`} target="_blank" rel="noreferrer">Download bill {invoiceNo}</a>
}
function SecureAdmin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('nanu-admin-token') ?? '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  async function login(event: React.FormEvent) {
    event.preventDefault(); setError('')
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      if (!response.ok) throw new Error('Invalid email or password')
      const result = await response.json() as { token: string }
      sessionStorage.setItem('nanu-admin-token', result.token); setToken(result.token)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to sign in') }
  }
  if (token) return <><div className="border-b border-rule bg-paper px-4 py-2 text-right"><button className={lineButton} onClick={() => { sessionStorage.removeItem('nanu-admin-token'); setToken('') }}>Sign out</button></div><AdminPanel token={token}/></>
  return <main className="grid min-h-screen place-items-center bg-stock px-4"><form onSubmit={login} className="w-full max-w-md rounded-lg border border-rule bg-white p-6 shadow-lg"><img src="/branding/nr-wholesale.png" alt="NR Wholesale" className="mb-3 w-56 rounded bg-black p-1" /><h1 className={`${heading} mt-1 text-brand`}>Admin sign in</h1><p className="mt-2 text-sm text-muted">Sign in to manage orders and product prices.</p><label className="mt-5 block text-sm font-bold text-brand">Email<input required type="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-[#c5d2c7] px-3"/></label><label className="mt-3 block text-sm font-bold text-brand">Password<input required type="password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 min-h-11 w-full rounded-md border border-[#c5d2c7] px-3"/></label>{error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}<button className={`${primary} mt-5 w-full`} type="submit">Sign in</button></form></main>
}

function Stepper({ value, change, label, min = 1 }: { value: number; change: (value: number) => void; label: string; min?: number }) {
  const [draft, setDraft] = useState(String(value))
  const [error, setError] = useState('')
  const committedDraft = useRef<string | null>(null)
  useEffect(() => { setDraft(String(value)); setError('') }, [value])
  function commit(text = draft) {
    if (committedDraft.current === text) return
    if (!text) { setDraft(String(value)); setError('Enter a quantity.'); return }
    if (!/^\d{1,5}$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) < min || Number(text) > 10000) {
      setDraft(String(value)); setError(`Enter a whole number from ${min} to 10,000.`); return
    }
    const next = Number(text)
    setError(''); committedDraft.current = text
    if (next !== value) change(next)
  }
  function currentDraft() { return /^\d{1,5}$/.test(draft) && Number(draft) >= min && Number(draft) <= 10000 ? Number(draft) : value }
  return <div className="relative inline-flex h-11 shrink-0 items-center rounded-md border border-[#c5d2c7] bg-white text-brand">
    <button type="button" aria-label={`Decrease ${label} quantity`} disabled={value <= min} onClick={() => { const next = Math.max(min, currentDraft() - 1); setDraft(String(next)); setError(''); change(next) }} className="grid size-10 place-items-center rounded-l-md hover:bg-sage disabled:cursor-not-allowed disabled:text-[#7e8b82]"><Icon name="minus" size={16}/></button>
    <input aria-label={`Quantity for ${label}`} inputMode="numeric" pattern="[0-9]*" value={draft} onFocus={event => event.currentTarget.select()} onChange={event => { const text = event.target.value; committedDraft.current = null; setDraft(text); setError('') }} onBlur={() => commit()} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); commit() } if (event.key === 'Escape') { event.preventDefault(); committedDraft.current = null; setDraft(String(value)); setError(''); event.currentTarget.blur() } }} className="h-10 w-[4.5rem] border-x border-rule text-center text-sm font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand" />
    <button type="button" aria-label={`Increase ${label} quantity`} onClick={() => { const next = Math.min(10000, currentDraft() + 1); setDraft(String(next)); setError(''); change(next) }} className="grid size-10 place-items-center rounded-r-md hover:bg-sage"><Icon name="plus" size={16}/></button>
    {error && <span role="alert" className="absolute mt-16 max-w-48 rounded bg-white p-1 text-xs font-medium text-red-700 shadow">{error}</span>}
  </div>
}

function PackSizeSummary({ item }: { item: Product }) {
  const knownSizes = (sizesByProduct.get(item.id) ?? []).filter(size => size.known)
  if (!knownSizes.length) return null
  if (knownSizes.length === 1) return <span className="block text-sm text-muted">{knownSizes[0].label}</span>
  return <span className="block text-sm leading-snug"><span className="block font-semibold text-brand">{knownSizes.length} pack sizes</span>
    <span className="flex flex-wrap gap-x-1.5 text-muted">{knownSizes.slice(0, 3).map(({ label }, index) => <span key={label} className="inline-flex items-center gap-1.5 whitespace-nowrap">{index > 0 && <span aria-hidden="true">·</span>}{label}</span>)}{knownSizes.length > 3 && <span>+{knownSizes.length - 3} more</span>}</span>
  </span>
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  const pack = defaultPack(product)
  return <article className="relative min-w-0 border-b border-rule focus-within:z-10">
    <button onClick={onOpen} aria-label={`View ${product.brand} ${product.name} pack sizes and prices`} className="group flex h-full w-full flex-col pb-3 text-left">
      <ProductPhoto product={product} pack={pack} className="h-28 w-full bg-[#f9f7f0]! group-hover:bg-paper! sm:h-36 lg:h-40 xl:h-48"/>
      <span className="mt-2 block text-sm leading-tight font-medium text-stamp">{product.brand}</span>
      <span className="mt-0.5 block font-display text-[18px] leading-tight font-semibold group-hover:underline">{product.name}</span>
      <span className="mt-auto block w-full pt-2"><PackSizeSummary item={product}/></span>
      <span className="mt-1 block text-sm font-semibold text-brand tabular-nums">{mrpLabel(pack)} {priceLabel(pack.mrp)}{pack.mrp !== null && (sizesByProduct.get(product.id)?.length ?? 0) > 1 && <span className="font-normal text-muted"> · {packSize(pack)} pack</span>}</span>
    </button>
  </article>
}

function BrandBrowser({ onBrowse }: { onBrowse: (company: Company, option?: BrandOption) => void }) {
  const [company, setCompany] = useState<Company>()
  const [query, setQuery] = useState('')
  const options = company ? brandOptions[company].filter(option => fold(option.name).includes(fold(query.trim()))) : []
  return <section aria-labelledby="browse-brands" className="mt-5 sm:mt-6">
    <h2 id="browse-brands" className={sectionHeading}>Browse by company</h2>
    <p className="mt-1 text-sm text-muted">Choose a company to see its brands or product ranges.</p>
    <div className="mt-3 grid grid-cols-2 divide-x divide-rule border-y border-rule bg-[#faf7ef]">
      {companies.map(({ id, name }) => {
        const cover = companyCovers[id]
        const secondCover = featuredProducts.find(item => companyOf(item) === id && item !== cover)
        return <button key={id} type="button" aria-expanded={company === id} aria-controls="company-brand-options" onClick={() => { setCompany(company === id ? undefined : id); setQuery('') }} className={`group relative grid min-w-0 gap-1 border-b-2 px-3 pt-2 pb-2.5 text-left focus-visible:z-10 sm:grid-cols-[minmax(0,1fr)_minmax(110px,1fr)] sm:items-center sm:gap-4 sm:px-5 sm:py-3 lg:px-6 lg:py-4 ${company === id ? 'border-b-stamp bg-sage' : 'border-b-transparent hover:bg-paper'}`}>
          <div className="flex h-17 min-w-0 items-end justify-center sm:order-2 sm:h-21 lg:h-27 lg:gap-2">
            {[cover, secondCover].map((item, index) => item && <ProductPhoto key={item.id} product={item} pack={defaultPack(item)} className={`${index ? 'h-[85%]' : 'h-full'} w-[43%] max-w-[78px] bg-transparent! lg:max-w-[104px]`} compact/>)}
          </div>
          <span className="flex min-w-0 items-center justify-between gap-1.5 sm:order-1">
            <span className="min-w-0"><span className="block font-display text-[22px] leading-tight font-semibold text-brand group-hover:underline group-hover:underline-offset-4 sm:text-[26px]">{name}</span><span className="block text-sm leading-tight text-muted">{brandOptions[id].length} {id === 'hul' ? 'brands' : 'product ranges'}</span></span>
            <span className={`shrink-0 text-stamp ${company === id ? '-rotate-90' : 'rotate-90'}`}><Icon name="chevron" size={17}/></span>
          </span>
        </button>
      })}
    </div>
    <div id="company-brand-options" hidden={!company} className="border-b border-rule px-0.5 pt-3 pb-4 sm:pt-4">
      {company && <>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h3 className="font-display text-xl font-semibold text-brand">{company === 'hul' ? 'HUL brands' : company === 'pitaara' ? 'Pitaara product ranges' : 'Other brands'}</h3>
          <button onClick={() => onBrowse(company)} className={lineButton}>View all {companies.find(c=>c.id===company)?.name} products <Icon name="arrow" size={16}/></button>
        </div>
        {(company === 'hul' || company === 'other') && <label className="mb-3 flex min-h-11 max-w-sm items-center gap-2 border-b border-[#aaa798] bg-stock px-2.5 text-brand">
          <Icon name="search" size={18}/><input type="search" aria-label="Find an HUL brand" placeholder="Find an HUL brand" value={query} onChange={event => setQuery(event.target.value)} className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted"/>
        </label>}
        {options.length ? <ul className="grid grid-cols-2 gap-x-3 gap-y-2 min-[360px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4 xl:grid-cols-8">{options.map(option => <li key={option.id} className="min-w-0">
          <button onClick={() => onBrowse(company, option)} className="group flex h-full min-h-24 w-full min-w-0 flex-col items-center gap-1.5 border-b border-rule px-1 pb-2 text-center text-sm leading-tight font-semibold text-brand hover:border-stamp hover:bg-paper">
            <ProductPhoto product={option.item} pack={option.pack} className="h-16 w-full bg-[#faf7ef]! sm:h-19 lg:h-22" brandThumbnail compact/>
            <span className="min-w-0 [overflow-wrap:anywhere] group-hover:underline">{option.name}</span>
          </button>
        </li>)}</ul> : <p role="status" className="text-sm text-muted">No HUL brands match that search.</p>}
      </>}
    </div>
  </section>
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: { id: string; name: string }[] }) {
  return <label className="flex min-w-0 flex-col gap-1.5 text-sm font-bold text-brand"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)} className="min-h-11 w-full rounded-md border border-[#c5d2c7] bg-white px-2.5 font-semibold text-ink">{options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>
}

function FilterFields({ value, onChange }: { value: Filters; onChange: (value: Filters) => void }) {
  return <>
    <FilterSelect label="Company" value={value.company} onChange={company => onChange({ ...value, company: company as Filters['company'], brand: 'all', range: 'all' })} options={[{ id: 'all', name: 'All companies' }, ...companies]}/>
    {value.company === 'pitaara'
      ? <FilterSelect label="Product range" value={value.range} onChange={range => onChange({ ...value, range: range as Filters['range'] })} options={[{ id: 'all', name: 'All Pitaara ranges' }, ...pitaaraRanges]}/>
      : <FilterSelect label="Brand" value={value.brand} onChange={brand => onChange({ ...value, brand })} options={[{ id: 'all', name: 'All brands' }, ...(value.company === 'hul' || value.company === 'other' ? brandOptions[value.company] : brands.map(name => ({ id: name, name })))]}/>}
    <FilterSelect label="Category" value={value.category} onChange={category => onChange({ ...value, category: category as Filters['category'] })} options={[{ id: 'all', name: 'All categories' }, ...categories]}/>
    <FilterSelect label="Pack unit" value={value.unit} onChange={unit => onChange({ ...value, unit: unit as Filters['unit'] })} options={[{ id: 'all', name: 'All units' }, ...units]}/>
  </>
}

function CatalogueProductRow({ item, pack, onOpen, change, quantity }: { item: Product; pack: Pack; onOpen: () => void; change: (amount: number) => void; quantity: number }) {
  return <article className="grid min-w-0 gap-2 py-3 md:grid-cols-[minmax(0,1fr)_minmax(268px,0.65fr)] md:items-center md:gap-x-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(350px,0.85fr)] lg:gap-x-8 lg:py-3.5">
    <button onClick={onOpen} aria-label={`View ${item.brand} ${item.name} pack sizes and prices`} className="group flex min-h-16 w-full min-w-0 items-center gap-3 text-left lg:gap-4">
      <ProductPhoto product={item} pack={pack} className="size-16 shrink-0 bg-white! lg:size-20" compact/>
      <span className="min-w-0"><span className="block text-sm font-medium text-stamp">{item.brand}</span><span className="block text-base leading-snug font-semibold text-ink group-hover:underline">{item.name}</span><span className="mt-1 block"><PackSizeSummary item={item}/></span></span>
      <span className="ml-auto text-brand"><Icon name="chevron" size={16}/></span>
    </button>
    <div className="border-l-2 border-rule bg-paper px-2.5 py-2 text-sm md:border-l-0 md:bg-transparent md:p-0 lg:border-l lg:bg-paper lg:px-4 lg:py-3 xl:grid xl:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)] xl:items-center xl:gap-4">
      <p className="mb-1 font-semibold text-brand xl:mb-0">{packLabel(pack)}{item.source === 'drive' && <span className="font-normal text-muted xl:block"><span className="xl:hidden"> · </span>SKU {pack.id}</span>}</p>
      <dl className="grid grid-cols-2 gap-1 lg:gap-2">
        {[{ name: `${mrpLabel(pack)} / ${sellingUnitLabel(pack)}`, value: pack.mrp }, { name: `Rate / ${sellingUnitLabel(pack)}`, value: pack.price }].map(({ name, value }) => <div key={name} className="min-w-0"><dt className="text-muted">{name}</dt><dd className={`tabular-nums ${value === null || value <= 0 ? 'text-muted' : 'font-bold text-brand'}`}>{value === null || value <= 0 ? 'Not set' : money(value)}</dd></div>)}
      </dl>
    </div>
    {pack.price !== null && <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end"><span className="block text-sm font-semibold text-muted">{quantity ? 'In cart' : 'Add to cart'} · {sellingUnitLabel(pack)}</span><Stepper label={`${item.brand} ${item.name}, ${sellingUnitLabel(pack)}`} value={quantity} min={0} change={change}/></div>}
  </article>
}

export default function App() {
  if (window.location.pathname === '/admin' || new URLSearchParams(window.location.search).get('admin') === '1') return <SecureAdmin/>
  const [page, setPage] = useState<Page>('home')
  const [backPage, setBackPage] = useState<Page>('home')
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [pendingFilters, setPendingFilters] = useState<Filters>(emptyFilters)
  const [query, setQuery] = useState('')
  const [homeQuery, setHomeQuery] = useState('')
  const [visibleLimit, setVisibleLimit] = useState(pageSize)
  const [product, setProduct] = useState(products[0])
  const [pack, setPack] = useState(defaultPack(products[0]))
  const [rate, setRate] = useState<Rate>('wholesale')
  const [quantity, setQuantity] = useState(1)
  const detailQuantity = useRef(1)
  const [cart, setCart] = useState<CartLine[]>([])
  const cartReady = useRef(false)
  const activeCartStorageKey = useRef<string | null>(null)
  const [cartHydrated, setCartHydrated] = useState(false)
  const [notice, setNotice] = useState('')
  const [customer, setCustomer] = useState(() => { try { const saved = JSON.parse(localStorage.getItem('nr-wholesale-customer-profile') ?? '{}'); return { name: typeof saved.name === 'string' ? saved.name : '', phone: typeof saved.phone === 'string' ? saved.phone : '', address: typeof saved.address === 'string' ? saved.address : '' } } catch { return { name: '', phone: '', address: '' } } })
  const [placingOrder, setPlacingOrder] = useState(false)
  const [lastOrderReceipt, setLastOrderReceipt] = useState<{ id: string; access: string } | null>(() => { try { const savedCustomer = JSON.parse(localStorage.getItem('nr-wholesale-customer-profile') ?? '{}'); const key = customerStorageKey(String(savedCustomer.phone ?? '')); return JSON.parse(localStorage.getItem(`nr-wholesale-last-order:${key}`) ?? 'null') } catch { return null } })
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [, refreshCatalogue] = useState(0)
  const [catalogueReady, setCatalogueReady] = useState(false)
  const cartDialog = useRef<HTMLDialogElement>(null)
  const filterDialog = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const focusSearch = useRef(false)
  const lastPage = useRef<Page>('home')

  useEffect(() => {
    let active = true
    const loadCatalogue = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`, { cache: 'no-store' })
        if (!response.ok) { setCatalogueReady(true); return }
        const remote = await response.json() as Product[]
        if (!active || !Array.isArray(remote)) return
        syncRemoteCatalogue(remote, true)
        setCart(current => current.map(line => {
          const item = importedProducts.find(product => product.id === line.product.id)
          const currentPack = item?.packs.find(option => option.id === line.pack.id)
          if (!item || !currentPack) return line
          const updated = { ...line, product: item, pack: currentPack }
          return { ...updated, key: cartKey(updated) }
        }))
        refreshCatalogue(value => value + 1)
        setCatalogueReady(true)
      } catch { setCatalogueReady(true) /* Keep the bundled catalogue available while the API is offline. */ }
    }
    void loadCatalogue()
    const timer = window.setInterval(() => { void loadCatalogue() }, 5000)
    window.addEventListener('focus', loadCatalogue)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', loadCatalogue) }
  }, [])

  useEffect(() => {
    if (!catalogueReady) return
    const nextKey = `nr-wholesale-cart:${customerStorageKey(customer.phone)}`
    const previousKey = activeCartStorageKey.current
    if (previousKey === nextKey) return
    if (previousKey && cartHydrated) {
      try { localStorage.setItem(previousKey, JSON.stringify(cart.map(line => ({ productId: line.product.id, packId: line.pack.id, quantity: line.quantity })))) } catch { /* Keep switching profiles usable when browser storage is unavailable. */ }
    }
    let restored: CartLine[] = []
    try {
      const saved = JSON.parse(localStorage.getItem(nextKey) ?? '[]') as { productId: string; packId: string; quantity: number }[]
      restored = saved.flatMap(line => {
        if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) return []
        const item = importedProducts.find(product => product.id === line.productId && product.status !== 'draft')
        const pack = item?.packs.find(option => option.id === line.packId)
        if (!item || !pack || !(Number(selectedPrice(pack, 'wholesale')) > 0)) return []
        const choice = { product: item, pack, rate: 'wholesale' as const, quantity: line.quantity }
        return [{ ...choice, key: cartKey(choice) }]
      })
    } catch { restored = [] }
    if (previousKey === 'nr-wholesale-cart:guest' && nextKey !== previousKey && cart.length) {
      for (const guestLine of cart) {
        const index = restored.findIndex(line => line.key === guestLine.key)
        if (index < 0) restored.push(guestLine)
        else restored[index] = { ...restored[index], quantity: Math.max(restored[index].quantity, guestLine.quantity) }
      }
    }
    activeCartStorageKey.current = nextKey
    setCart(restored)
    cartReady.current = true
    setCartHydrated(true)
  }, [catalogueReady, customer.phone, cart])

  useEffect(() => {
    const key = activeCartStorageKey.current
    if (!cartReady.current || !cartHydrated || !key) return
    try { localStorage.setItem(key, JSON.stringify(cart.map(line => ({ productId: line.product.id, packId: line.pack.id, quantity: line.quantity })))) } catch { /* Keep checkout usable when browser storage is unavailable. */ }
  }, [cart, cartHydrated])

  useEffect(() => {
    try { setLastOrderReceipt(JSON.parse(localStorage.getItem(`nr-wholesale-last-order:${customerStorageKey(customer.phone)}`) ?? 'null')) } catch { setLastOrderReceipt(null) }
  }, [customer.phone])

  useEffect(() => { try { localStorage.setItem('nr-wholesale-customer-profile', JSON.stringify(customer)) } catch { /* The checkout remains usable if browser storage is unavailable. */ } }, [customer])

  useEffect(() => {
    if (lastPage.current === page) return
    lastPage.current = page
    window.scrollTo(0, 0)
    if (focusSearch.current && page === 'catalogue') {
      focusSearch.current = false
      search.current?.focus({ preventScroll: true })
    } else main.current?.focus({ preventScroll: true })
  }, [page])

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const cartUnavailable = cart.filter(line => {
    const item = importedProducts.find(product => product.id === line.product.id)
    const currentPack = item?.packs.find(option => option.id === line.pack.id)
    return !item || item.status === 'draft' || !currentPack || !(Number(selectedPrice(currentPack, line.rate)) > 0)
  })
  const cartPackLabel = `${cartCount} ${cartCount === 1 ? 'item' : 'items'}`
  const cartTotal = cart.reduce((sum, line) => sum + line.quantity * unitPrice(line), 0)
  const filterCount = Object.values(filters).filter(value => value !== 'all').length
  const activeFilters = [
    companies.find(item => item.id === filters.company)?.name,
    filters.brand !== 'all' ? filters.brand : undefined,
    pitaaraRanges.find(item => item.id === filters.range)?.name,
    categories.find(item => item.id === filters.category)?.name,
    units.find(item => item.id === filters.unit)?.name,
  ].filter(Boolean)
  const searchValue = normalisePackSearch(query.trim())
  const sizeExpression = /\b\d+(?:\.\d+)?\s+(?:kg|ml|g|l|pieces?)\b/g
  const sizeTerms = searchValue.match(sizeExpression) ?? []
  const searchWords = searchValue.replace(sizeExpression, ' ').trim().split(/\s+/)
  const matchingProducts = (selection: Filters) => {
    const matches = new Map<string, { item: Product; pack: Pack }>()
    for (const { item, pack, company, range, text } of variants) {
      if (matches.has(item.id)) continue
      if ((selection.category === 'all' || item.category === selection.category)
        && (selection.company === 'all' || company === selection.company)
        && (selection.brand === 'all' || item.brand === selection.brand)
        && (selection.range === 'all' || range === selection.range)
        && (selection.unit === 'all' || pack.unit === selection.unit)
        && searchWords.every(word => text.includes(word))
        && (!sizeTerms.length || sizeTerms.every(term => normalisePackSearch(packSize(pack)).match(sizeExpression)?.includes(term)))) matches.set(item.id, { item, pack })
    }
    return [...matches.values()]
  }
  const filtered = page === 'catalogue' ? matchingProducts(filters) : []
  const currentSizes = (sizesByProduct.get(product.id) ?? []).map(size => size.label)
  const sizePacks = product.packs.filter(option => packSize(option) === packSize(pack))
  const currentShades = [...new Set(sizePacks.map(option => option.shade))]
  const samePackListings = sizePacks.filter(option => option.shade === pack.shade)
  const activePrice = selectedPrice(pack, rate)

  function changeFilters(next: Filters) {
    setFilters(next)
    setVisibleLimit(pageSize)
  }

  function navigate(next: Page) {
    setNotice('')
    setPage(next)
  }

  function catalogue(filter: Category | 'all' = 'all', term = '') {
    changeFilters({ ...emptyFilters, category: filter })
    setQuery(term)
    navigate('catalogue')
  }

  function browseCompany(company: Company, option?: BrandOption) {
    const range = pitaaraRanges.find(item => item.id === option?.id)?.id ?? 'all'
    changeFilters({ ...emptyFilters, company, brand: company !== 'pitaara' ? option?.id ?? 'all' : 'all', range: company === 'pitaara' ? range : 'all' })
    setQuery('')
    navigate('catalogue')
  }

  function openProduct(item: Product, selected = defaultPack(item)) {
    setBackPage(page)
    setProduct(item)
    setPack(selected)
    setRate('wholesale')
    const existing = cart.find(line => line.product.id === item.id && line.pack.id === selected.id)
    detailQuantity.current = existing?.quantity ?? 1
    setQuantity(detailQuantity.current)
    navigate('product')
  }

  function addToCart(choices: Choice[]) {
    if (!choices.length || choices.some(choice => selectedPrice(choice.pack, choice.rate) === null || !Number.isSafeInteger(choice.quantity) || choice.quantity < 1)) return
    setCart(previous => {
      const next = [...previous]
      for (const choice of choices) {
        const key = cartKey(choice)
        const index = next.findIndex(line => line.key === key)
        if (index < 0) next.push({ ...choice, key })
        else next[index] = { ...next[index], quantity: choice.quantity }
      }
      return next
    })
    const count = choices.reduce((total, choice) => total + choice.quantity, 0)
    setNotice(`${count} ${count === 1 ? 'item' : 'items'} set in cart.`)
  }

  function changeCart(key: string, value: number) {
    setCart(previous => value === 0 ? previous.filter(line => line.key !== key) : previous.map(line => line.key === key ? { ...line, quantity: value } : line))
  }

  async function saveCustomerProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileMessage('')
    try {
      const response = await fetch(`${API_URL}/api/customer-profiles`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(customer) })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(body?.error ?? 'Could not send profile details to the store.')
      setProfileMessage('Your profile details were sent to the store and are visible in the admin Customers tab.')
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'Could not send profile details to the store.')
    } finally { setProfileSaving(false) }
  }

  async function placeOrder() {
    if (placingOrder) return
    if (!cart.length || !customer.name || !customer.phone || !customer.address) return
    if (cartUnavailable.length) { setNotice('A cart item is no longer available. Remove it or refresh the catalogue.'); return }
    setPlacingOrder(true)
    try {
      const response = await fetch(`${API_URL}/api/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customerName: customer.name, phone: customer.phone, address: customer.address, items: cart.map(line => ({ productId: line.product.id, packId: line.pack.id, unitId: sellingUnitId(line.pack), expectedPricePaise: Math.round(unitPrice(line) * 100), quantity: line.quantity })) }) })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.error ?? `Order could not be submitted (${response.status})`)
      if (result?.id && result?.invoiceAccessToken) {
        const receipt = { id: String(result.id), access: String(result.invoiceAccessToken) }
        setLastOrderReceipt(receipt)
        try { localStorage.setItem(`nr-wholesale-last-order:${customerStorageKey(customer.phone)}`, JSON.stringify(receipt)) } catch { /* The in-memory receipt link still works for this visit. */ }
      }
      setCart([]); cartDialog.current?.close(); setNotice(`Order ${String(result?.id ?? '').slice(0, 8)} sent to the store.`)
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Order could not be submitted') } finally { setPlacingOrder(false) }
  }

  function retailQuantity(item: Product, pack: Pack, quantity: number) {
    if (pack.price === null) return
    const choice = { product: item, pack, rate: 'wholesale', quantity } as const
    const key = cartKey(choice)
    if (quantity === 0) {
      const existing = cart.find(line => line.key === key)
      if (!existing || !window.confirm(`Remove ${item.name} from your cart?`)) return
      setCart(previous => previous.filter(line => line.key !== key))
      setNotice(`${item.name} removed from cart.`)
      return
    }
    setCart(previous => {
      const existing = previous.find(line => line.key === key)
      if (!existing) return [...previous, { ...choice, key }]
      return previous.map(line => line.key === key ? { ...line, quantity } : line)
    })
  }

  const openCart = () => cartDialog.current?.showModal()
  const activeNav = page === 'product' ? backPage : page

  return <>
    {!catalogueReady && <div className="fixed inset-0 z-50 grid place-items-center bg-stock px-5 text-center"><div><img src="/branding/nr-wholesale.png" alt="NR Wholesale" className="mx-auto mb-4 w-56 rounded bg-black p-2"/><p className="font-semibold text-brand">Loading current catalogue and prices…</p></div></div>}
    <header className="border-b-2 border-[#ff8000] bg-[#050505] text-white">
      <div className="mx-auto flex min-h-[70px] max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:min-h-[76px] sm:px-8 lg:min-h-[82px] lg:max-w-[1328px] lg:px-10 xl:px-12">
        <button onClick={() => navigate('home')} aria-label="NR Wholesale home" className="flex min-h-11 min-w-0 items-center text-left"><img src="/branding/nr-wholesale.png" alt="NR Wholesale" className="h-auto w-[176px] sm:w-[238px]" /></button>
        <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
          {navItems.map(item => <button key={item.page} aria-current={activeNav === item.page ? 'page' : undefined} onClick={() => item.page === 'catalogue' ? catalogue() : navigate(item.page)} className={`inline-flex min-h-11 items-center border-b px-2.5 text-sm font-semibold whitespace-nowrap lg:px-4 ${activeNav === item.page ? 'border-brass text-brass' : 'border-transparent text-stock hover:border-white/50'}`}>{item.label}</button>)}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <button aria-label="Search products" className="grid size-11 place-items-center rounded-sm hover:bg-white/10" onClick={() => { if (page === 'catalogue') search.current?.focus(); else { focusSearch.current = true; catalogue() } }}><Icon name="search" size={21}/></button>
          <button aria-label={`Open cart, ${cartPackLabel}`} onClick={openCart} className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border border-white/40 px-2 text-sm font-bold hover:bg-white/10"><Icon name="bag" size={19}/><span className="hidden lg:inline">Cart</span>{cartCount > 0 && <span className="text-[12px] tabular-nums">{cartCount}</span>}</button>
        </div>
      </div>
    </header>

    <main ref={main} tabIndex={-1} className={`mx-auto max-w-6xl px-4 pt-5 outline-none sm:px-8 sm:pt-8 lg:max-w-[1328px] lg:px-10 lg:pt-10 xl:px-12 ${page === 'catalogue' ? 'pb-40 md:pb-24' : 'pb-24 md:pb-12'}`}>
      {page === 'home' && <>
        <section aria-labelledby="home-title" className="border-b border-rule pb-4 sm:pb-6 lg:grid lg:grid-cols-[minmax(250px,0.75fr)_minmax(0,1.65fr)] lg:items-center lg:gap-x-8 lg:pb-8">
          <h1 id="home-title" className={`${heading} text-brand sm:text-[42px] lg:col-start-1 lg:row-start-1`}>Store catalogue</h1>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted lg:col-start-1 lg:row-start-2"><span className="text-stamp"><Icon name="pin" size={16}/></span>Barwala, Haryana, India</p>
          <div className="mt-3.5 grid items-center gap-2 sm:grid-cols-1 sm:gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:gap-5">
            <form role="search" onSubmit={event => { event.preventDefault(); catalogue('all', homeQuery.trim()) }} className="flex min-w-0 items-center gap-2 rounded-sm border border-[#c6c8b9] bg-white p-1 pl-3">
              <span className="text-brand"><Icon name="search" size={19}/></span>
              <input type="search" aria-label="Search the store catalogue" placeholder="Product, brand or SKU" value={homeQuery} onChange={event => setHomeQuery(event.target.value)} className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted"/>
              <button type="submit" className={`${primary} shrink-0`}>Search</button>
            </form>

          </div>
        </section>
        <BrandBrowser onBrowse={browseCompany}/>
        <div className="mt-5 grid gap-5 md:grid-cols-[205px_minmax(0,1fr)] md:gap-8 lg:mt-7 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
          <section aria-labelledby="categories">
            <div className="flex min-h-11 items-center"><h2 id="categories" className={sectionHeading}>Categories</h2></div>
            <div className="grid grid-cols-2 border-y border-rule md:grid-cols-1">
              {homeCategories.map((item, index) => <button key={item.id} onClick={() => catalogue(item.id)} className={`flex min-h-12 min-w-0 items-center gap-2 px-2 text-left text-sm leading-tight font-bold hover:bg-paper md:px-1 ${index % 2 === 0 ? 'border-r border-rule md:border-r-0' : ''} ${index >= 2 ? 'border-t border-rule' : index === 1 ? 'md:border-t md:border-rule' : ''}`}>
                <span className="text-brand"><Icon name={item.icon} size={18}/></span><span>{item.name}</span><span className="ml-auto hidden text-brand min-[370px]:inline"><Icon name="chevron" size={14}/></span>
              </button>)}
            </div>
          </section>
          <section aria-labelledby="featured-products">
            <div className="flex min-h-11 items-center justify-between gap-2"><h2 id="featured-products" className={sectionHeading}>Featured products</h2><button onClick={() => catalogue()} className={`${lineButton} shrink-0`}>View all <Icon name="arrow" size={16}/></button></div>
            <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5">{featuredProducts.map(item => <ProductCard key={item.id} product={item} onOpen={() => openProduct(item)}/>)}</div>
          </section>
        </div>
      </>}

      {page === 'profile' && <section className="mx-auto max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[0.12em] text-stamp">Your account</p><h1 className={`${heading} mt-1 text-brand sm:text-4xl`}>Profile</h1><p className="mt-2 text-sm text-muted">Save your delivery details for checkout and send a copy to the store admin.</p><form className="mt-5 grid gap-4 rounded-lg border border-rule bg-white p-4 sm:p-6" onSubmit={saveCustomerProfile}><label className="grid gap-1.5 text-sm font-semibold text-brand">Name<input autoComplete="name" value={customer.name} onChange={event => setCustomer({ ...customer, name: event.target.value })} className="min-h-11 rounded-md border border-[#c5d2c7] px-3" placeholder="Your name" /></label><label className="grid gap-1.5 text-sm font-semibold text-brand">Mobile number<input autoComplete="tel" type="tel" value={customer.phone} onChange={event => setCustomer({ ...customer, phone: event.target.value })} className="min-h-11 rounded-md border border-[#c5d2c7] px-3" placeholder="Your mobile number" /></label><label className="grid gap-1.5 text-sm font-semibold text-brand">Delivery address<textarea autoComplete="street-address" value={customer.address} onChange={event => setCustomer({ ...customer, address: event.target.value })} className="min-h-24 rounded-md border border-[#c5d2c7] px-3 py-2" placeholder="House, street, area and town" /></label><p className="text-sm text-muted">Your details stay saved in this browser for checkout. Choose Save profile to send them to the store admin.</p>{profileMessage && <p role="status" className="text-sm font-semibold text-brand">{profileMessage}</p>}<div className="grid gap-2 sm:grid-cols-2"><button type="submit" disabled={profileSaving || !customer.name || !customer.phone || !customer.address} className={primary}>{profileSaving ? 'Saving profile...' : 'Save profile to store'}</button><button type="button" className={secondary} onClick={() => catalogue()}>Browse catalogue</button></div></form></section>}

      {page === 'catalogue' && <>
        <h1 className={`${heading} text-brand sm:text-4xl`}>Product catalogue</h1>
        <p className="mt-1 text-sm text-muted">Store selling prices are not yet confirmed.</p>
        <div className="contents lg:mt-5 lg:grid lg:grid-cols-[minmax(230px,0.8fr)_minmax(0,2fr)] lg:items-end lg:gap-4 xl:gap-6">
          <div className="mt-4 flex flex-wrap items-center gap-2 lg:mt-0">
            <label className="flex min-h-11 min-w-40 flex-1 items-center gap-2 rounded-md border border-[#c5d2c7] px-3 text-brand"><Icon name="search" size={19}/><input ref={search} type="search" aria-label="Search by product, brand, or SKU" placeholder="Search product, brand or SKU" value={query} onChange={e => { setQuery(e.target.value); setVisibleLimit(pageSize) }} className="min-h-11 min-w-0 flex-1 text-base text-ink placeholder:text-muted"/></label>
            <button onClick={() => { setPendingFilters(filters); filterDialog.current?.showModal() }} aria-haspopup="dialog" className={`${secondary} px-2.5 md:hidden`}><Icon name="filter" size={18}/>Filters{filterCount > 0 && <span className="rounded bg-sage px-1.5 text-[12px]">{filterCount}</span>}</button>
          </div>
          <div aria-label="Catalogue filters" className="mt-3 hidden grid-cols-4 gap-3 md:grid lg:mt-0"><FilterFields value={filters} onChange={changeFilters}/></div>
        </div>
        {filterCount > 0 && <ul aria-label="Active filters" className="mt-3 flex flex-wrap gap-1.5 md:hidden">{activeFilters.map(label => <li key={label} className="rounded bg-sage px-2 py-1 text-[12px] font-bold text-brand">{label}</li>)}</ul>}
        <div className="mt-3 mb-2.5 flex min-h-7 flex-wrap items-center justify-between gap-1">
          <p aria-live="polite" className="text-sm font-bold text-muted">{filtered.length > visibleLimit ? `Showing ${visibleLimit} of ` : ''}{filtered.length.toLocaleString('en-IN')} {filtered.length === 1 ? 'product' : 'products'}</p>
          {filterCount > 0 && <button onClick={() => changeFilters(emptyFilters)} className={lineButton}>Clear filters ({filterCount})</button>}
        </div>
        {filtered.length ? <div className="divide-y divide-rule border-y border-rule">{filtered.slice(0, visibleLimit).map(({ item, pack }) => {
          const key = cartKey({ product: item, pack, rate: 'wholesale', quantity: 0 })
          return <CatalogueProductRow key={item.id} item={item} pack={pack} onOpen={() => openProduct(item, pack)} quantity={cart.find(line => line.key === key)?.quantity ?? 0} change={quantity => retailQuantity(item, pack, quantity)}/>
        })}</div> : <div className="rounded-lg border border-rule bg-paper p-5"><p className="font-bold">No products match your search and filters.</p><button className={lineButton} onClick={() => catalogue()}>Clear search and filters</button></div>}
        {filtered.length > visibleLimit && <div className="mt-4 text-center"><button className={secondary} onClick={() => setVisibleLimit(previous => previous + pageSize)}>Show more products</button></div>}
        <div className="fixed inset-x-0 bottom-[calc(61px+env(safe-area-inset-bottom))] z-10 border-t border-rule bg-white shadow-[0_-3px_16px_#18282112] md:bottom-0">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 lg:max-w-[1328px] lg:px-10 xl:px-12">
            <div aria-live="polite"><span className="block text-sm font-semibold text-muted">Cart subtotal · {cartPackLabel}</span><strong className="block font-display text-lg leading-tight">{money(cartTotal)}</strong></div>
            <button onClick={openCart} className={primary}><Icon name="bag" size={18}/>View cart</button>
          </div>
        </div>
      </>}

      {page === 'product' && <>
        <div className="mb-2 flex items-center justify-between gap-2"><button onClick={() => navigate(backPage)} className={lineButton}><Icon name="back" size={18}/>Back to {backPage === 'home' ? 'home' : 'catalogue'}</button></div>
        <div className="grid gap-4 md:grid-cols-[0.88fr_1.12fr] md:gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12 xl:gap-16">
          <ProductPhoto product={product} pack={pack} className="h-44 border-y border-rule bg-white! sm:h-60 md:h-96 md:border lg:h-[420px] xl:h-[480px]"/>
          <section aria-labelledby="pack-title" className="lg:min-w-0 lg:max-w-[580px]">
            <p className="text-sm font-medium text-muted"><span className="text-stamp">{product.brand}</span> · {categories.find(c => c.id === product.category)?.name}</p>
            <h1 id="pack-title" className={`${heading} mt-1 sm:text-4xl`}>{product.name}</h1>
            {product.description && <p className="mt-2 text-sm text-muted sm:text-base">{product.description}</p>}
            {product.source && <p className="mt-2 text-sm text-muted">SKU {pack.id}</p>}
            <fieldset className="mt-4">
              <legend className="mb-2 text-base font-semibold">Choose pack size</legend>
              <div className="flex flex-wrap gap-2">{currentSizes.map(size => <button key={size} aria-pressed={packSize(pack) === size} onClick={() => { const options = product.packs.filter(option => packSize(option) === size); setPack(options.find(option => option.shade === pack.shade) ?? options[0]); setNotice('') }} className={`${secondary} ${size === packSize(pack) ? 'border-brand! bg-sage ring-1 ring-inset ring-brand' : ''}`}>{size}</button>)}</div>
            </fieldset>
            {currentShades.some(Boolean) && <fieldset className="mt-4"><legend className="mb-2 font-display text-base font-extrabold">Choose shade</legend><div className="flex flex-wrap gap-2">{currentShades.map(shade => <button key={shade ?? 'unspecified'} aria-pressed={shade === pack.shade} onClick={() => { const option = sizePacks.find(option => option.shade === shade); if (option) setPack(option); setNotice('') }} className={`${secondary} ${shade === pack.shade ? 'border-brand! bg-sage ring-1 ring-inset ring-brand' : ''}`}>{shade ?? 'Shade not specified'}</button>)}</div></fieldset>}
            {samePackListings.length > 1 && <fieldset className="mt-4"><legend className="mb-2 font-display text-base font-extrabold">Choose SKU</legend><div className="flex flex-wrap gap-2">{samePackListings.map(option => <button key={option.id} aria-pressed={pack.id === option.id} onClick={() => { setPack(option); setNotice('') }} className={`${secondary} ${pack.id === option.id ? 'border-brand! bg-sage ring-1 ring-inset ring-brand' : ''}`}>{option.id}</button>)}</div></fieldset>}
            <fieldset className="mt-4">
              <legend className="mb-2 text-base font-semibold">Price</legend>
              <p className="text-xl font-bold text-brand">Rate: {priceLabel(pack.price)}{pack.price !== null && <span className="text-sm font-normal text-muted"> / {sellingUnitLabel(pack)}</span>}</p>
              <p className="mt-2 text-sm text-muted">{mrpLabel(pack)}: {priceLabel(pack.mrp)}{pack.mrp !== null && ` per ${sellingUnitLabel(pack)}`}</p>
              {pack.referencePrice && <p className="mt-1 text-sm text-muted">{pack.referencePrice.label}: {money(pack.referencePrice.amount)} (from the supplied filename)</p>}
            </fieldset>
            {activePrice === null ? <p className="mt-4 border-t border-rule pt-3 text-sm text-muted">This pack isn’t available to order until a selling price is confirmed.</p> : <>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-rule pt-3"><span className="font-display text-base font-extrabold">Qty ({sellingUnitQuantityLabel(pack)})</span><Stepper value={quantity} label={`${product.name}, ${sellingUnitLabel(pack)}`} change={value => { detailQuantity.current = value; setQuantity(value) }}/></div>
              <div className="mt-2 flex flex-wrap gap-1.5">{[6,12,24,48,100].map(amount=><button key={amount} type="button" onClick={()=>{ detailQuantity.current = amount; setQuantity(amount) }} className="min-h-9 rounded border border-rule px-2 text-xs font-semibold text-brand">{amount}</button>)}</div>
              <button className={`${primary} mt-3 w-full justify-between`} onClick={() => addToCart([{ product, pack, rate, quantity: detailQuantity.current }])}><span className="inline-flex items-center gap-2"><Icon name="bag" size={18}/>{cart.some(line=>line.product.id===product.id&&line.pack.id===pack.id)?'Update cart':'Add to cart'}</span><span>{money(activePrice * detailQuantity.current)}</span></button>
            </>}
          </section>
        </div>
      </>}
      <div role="status" aria-atomic="true">{notice && <div className={`fixed right-4 left-4 z-30 mx-auto flex max-w-sm flex-wrap items-center justify-between gap-2 rounded-md border border-[#b7cdb9] bg-sage px-3 text-sm font-bold text-brand shadow-lg md:right-6 md:left-auto bottom-[calc(72px+env(safe-area-inset-bottom))] md:bottom-6`}><span className="flex items-center gap-2"><Icon name="check" size={18}/>{notice}</span>{lastOrderReceipt && <BuyerInvoiceLink receipt={lastOrderReceipt}/>}<button onClick={() => { openCart() }} className="min-h-11 whitespace-nowrap underline underline-offset-4">View cart</button><button aria-label="Dismiss confirmation" onClick={() => setNotice('')} className="grid size-11 shrink-0 place-items-center"><Icon name="close" size={17}/></button></div>}</div>
    </main>

    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-stock px-2 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {navItems.map(item => <button key={item.page} aria-current={activeNav === item.page ? 'page' : undefined} onClick={() => item.page === 'catalogue' ? catalogue() : navigate(item.page)} className={`my-1 flex min-h-13 flex-col items-center justify-center gap-1 border-t-2 px-0.5 text-sm leading-none font-semibold ${activeNav === item.page ? 'border-stamp text-brand' : 'border-transparent text-muted hover:bg-paper'}`}><Icon name={item.icon} size={19}/>{item.label}</button>)}
        <button onClick={openCart} aria-label={`Open cart, ${cartPackLabel}`} className="my-1 flex min-h-13 flex-col items-center justify-center gap-1 rounded-md px-0.5 text-sm leading-none font-bold text-muted hover:bg-paper"><span className="relative"><Icon name="bag" size={19}/>{cartCount > 0 && <span className="absolute -top-1 left-4 rounded bg-brand px-1 text-[12px] leading-4 text-white">{cartCount}</span>}</span>Cart</button>
      </div>
    </nav>

    <dialog ref={filterDialog} aria-labelledby="filter-title" className="inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none rounded-t-xl bg-white text-ink shadow-xl backdrop:bg-[#14291f]/45">
      <div className="sticky top-0 flex items-center justify-between border-b border-rule bg-white px-4 py-2"><h2 id="filter-title" className={heading}>Filter catalogue</h2><button autoFocus onClick={() => filterDialog.current?.close()} aria-label="Close filters" className="grid size-11 place-items-center rounded-md text-brand hover:bg-sage"><Icon name="close"/></button></div>
      <div className="grid gap-3 px-4 py-4"><FilterFields value={pendingFilters} onChange={setPendingFilters}/></div>
      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-rule bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"><button className={secondary} onClick={() => setPendingFilters(emptyFilters)}>Reset</button><button className={primary} onClick={() => { changeFilters(pendingFilters); filterDialog.current?.close() }}>Apply filters · {page === 'catalogue' ? matchingProducts(pendingFilters).length.toLocaleString('en-IN') : 0}</button></div>
    </dialog>

    <dialog ref={cartDialog} aria-labelledby="cart-title" className="inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none rounded-t-xl bg-white text-ink shadow-xl backdrop:bg-[#14291f]/45 sm:inset-auto sm:top-0 sm:right-0 sm:bottom-0 sm:h-dvh sm:max-h-none sm:w-[420px] sm:rounded-none">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-rule bg-white px-4 py-2 sm:px-5"><h2 id="cart-title" className={heading}>Your cart</h2><button autoFocus onClick={() => cartDialog.current?.close()} aria-label="Close cart" className="grid size-11 place-items-center rounded-md text-brand hover:bg-sage"><Icon name="close"/></button></div>
      <div className="px-4 py-3 sm:px-5">
        {cart.length === 0 ? <><p className="my-3 text-sm text-muted">Your cart is empty. Choose a product and add a pack to get started.</p><button className={primary} onClick={() => { cartDialog.current?.close(); catalogue() }}>Browse catalogue</button></> : <>
          <ul className="divide-y divide-rule">{cart.map(line => <li key={line.key} className="py-3"><div className="flex items-center gap-3"><ProductPhoto product={line.product} pack={line.pack} className="size-14 shrink-0" compact/><div className="min-w-0 flex-1"><strong className="block text-sm">{line.product.brand} {line.product.name}</strong><span className="text-sm text-muted">{packLabel(line.pack)} · Rate {money(unitPrice(line))} / {sellingUnitLabel(line.pack)}</span></div><strong>{money(unitPrice(line) * line.quantity)}</strong></div>
          <div className="mt-2 flex items-center justify-between"><Stepper value={line.quantity} change={value => changeCart(line.key, value)} label={`${line.product.name} ${packLabel(line.pack)} ${line.rate}`}/><button onClick={() => { if (window.confirm(`Remove ${line.product.name} from your cart?`)) changeCart(line.key, 0) }} aria-label={`Remove ${line.product.name}, ${packLabel(line.pack)}, ${line.rate}`} className={`${lineButton} px-2`}>Remove</button></div></li>)}</ul>
          <div className="flex justify-between border-t border-rule pt-4 font-display text-lg font-extrabold"><span>Subtotal</span><span>{money(cartTotal)}</span></div>
          {cartUnavailable.length > 0 && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{cartUnavailable.length} cart {cartUnavailable.length === 1 ? 'item is' : 'items are'} no longer available at a confirmed rate. Remove them or refresh the catalogue.</p>}
          <p className="mt-2 text-sm text-muted">Online payment coming soon. Choose Cash on Delivery to place this order.</p>
          <div className="mt-4 grid gap-2"><input placeholder="Customer name" value={customer.name} onChange={event => setCustomer({ ...customer, name: event.target.value })} className="min-h-11 rounded-md border border-[#c5d2c7] px-3"/><input placeholder="Mobile number" type="tel" value={customer.phone} onChange={event => setCustomer({ ...customer, phone: event.target.value })} className="min-h-11 rounded-md border border-[#c5d2c7] px-3"/><textarea placeholder="Delivery address" value={customer.address} onChange={event => setCustomer({ ...customer, address: event.target.value })} className="min-h-20 rounded-md border border-[#c5d2c7] px-3 py-2"/></div>
          <button disabled={placingOrder || cartUnavailable.length > 0 || !customer.name || !customer.phone || !customer.address} onClick={placeOrder} className={`${primary} mt-4 w-full`}>{placingOrder ? 'Placing order...' : 'Place order · Cash on Delivery'}</button>
          <a href="https://wa.me/919416432714?text=Hello%20NR%20Wholesale%2C%20I%20need%20help%20with%20an%20order." target="_blank" rel="noreferrer" className={`${secondary} mt-2 w-full`}>Contact on WhatsApp</a>
        </>}
      </div>
    </dialog>
  </>
}
