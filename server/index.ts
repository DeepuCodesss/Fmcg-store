import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pg from 'pg'
import { randomUUID } from 'node:crypto'
import catalogueImport from '../src/store-catalogue.json' with { type: 'json' }

const { Pool } = pg
const app = express()
const port = Number(process.env.API_PORT ?? 8787)
const jwtSecret = process.env.JWT_SECRET
if (!jwtSecret) console.warn('JWT_SECRET is missing; set it before production deployment.')
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes('render.com') ? { rejectUnauthorized: false } : undefined })

const allowedOrigins = process.env.FRONTEND_URL?.split(',').map(value => value.trim().replace(/\/+$/, ''))
app.use(cors({ origin: (origin, callback) => { if (!origin || !allowedOrigins || allowedOrigins.includes(origin.replace(/\/+$/, ''))) callback(null, true); else callback(new Error('Origin not allowed')) } }))
app.use(express.json({ limit: '10mb' }))

async function ensureSchema() {
  await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;
    CREATE TABLE IF NOT EXISTS admins (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
    CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name TEXT NOT NULL, brand TEXT NOT NULL, category TEXT NOT NULL, packs JSONB NOT NULL, status TEXT NOT NULL DEFAULT 'published', metadata JSONB NOT NULL DEFAULT '{}'::jsonb, updated_at TIMESTAMPTZ DEFAULT now());
    CREATE TABLE IF NOT EXISTS orders (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), customer_name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, items JSONB NOT NULL, total NUMERIC NOT NULL, status TEXT NOT NULL DEFAULT 'pending', payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery', created_at TIMESTAMPTZ DEFAULT now());
    CREATE TABLE IF NOT EXISTS customer_profiles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), customer_name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS catalogue_migrations (migration_key TEXT PRIMARY KEY, completed_at TIMESTAMPTZ NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS product_catalogue_backups (id BIGSERIAL PRIMARY KEY, migration_key TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), records JSONB NOT NULL);`)
  await pool.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery'")
  await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published', ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb")
  // A zero MRP is not a real price. Normalize legacy zero values to JSON null
  // so the API and admin UI treat them as unconfirmed instead of ₹0.
  await pool.query(`UPDATE products p SET packs = normalized.packs, updated_at = now()
    FROM (
      SELECT product.id,
        jsonb_agg(
          CASE
            WHEN item->>'mrp' ~ '^-?[0-9]+([.][0-9]+)?$' AND (item->>'mrp')::numeric <= 0
              THEN jsonb_set(item, '{mrp}', 'null'::jsonb, true)
            ELSE item
          END ORDER BY ordinal
        ) AS packs
      FROM products product
      CROSS JOIN LATERAL jsonb_array_elements(product.packs) WITH ORDINALITY AS entry(item, ordinal)
      GROUP BY product.id
    ) normalized
    WHERE p.id = normalized.id AND p.packs IS DISTINCT FROM normalized.packs`)
  // Replace legacy catalogue rows exactly once. Keep an archive snapshot for recovery;
  // users, admins, orders, and customer profiles are outside this transaction and remain intact.
  const migrationKey = 'nr-wholesale-catalogue-832-v1'
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT pg_advisory_xact_lock(hashtext('nr-wholesale-catalogue-832-v1'))")
    const applied = await client.query('SELECT 1 FROM catalogue_migrations WHERE migration_key = $1', [migrationKey])
    if (!applied.rowCount) {
      await client.query(
        `INSERT INTO product_catalogue_backups (migration_key, records)
         SELECT $1, COALESCE(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'brand', brand, 'category', category, 'packs', packs, 'status', status, 'metadata', metadata, 'updated_at', updated_at) ORDER BY id), '[]'::jsonb)
         FROM products ON CONFLICT (migration_key) DO NOTHING`,
        [migrationKey]
      )
      await client.query('DELETE FROM products')
      await client.query(
        `INSERT INTO products (id, name, brand, category, packs, status, metadata)
         SELECT item->>'id', item->>'name', item->>'brand', item->>'category', item->'packs', 'published',
           jsonb_build_object('serial', item->>'serial', 'excelRow', item->'excelRow', 'photoStatus', item->>'photoStatus', 'photoNote', item->>'photoNote', 'originalItem', item->>'originalItem', 'priceCheck', item->>'priceCheck', 'featured', item->>'featured', 'description', item->>'description')
         FROM jsonb_array_elements($1::jsonb) AS catalogue(item)`,
        [JSON.stringify(catalogueImport)]
      )
      await client.query('INSERT INTO catalogue_migrations (migration_key) VALUES ($1)', [migrationKey])
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  // Apply imported MRP corrections and estimates only when the database still has no MRP.
  // Existing administrator-entered values are left untouched.
  for (const item of catalogueImport as any[]) {
    for (const [index, pack] of (item.packs ?? []).entries()) {
      if (pack.mrpSource && Number(pack.mrp) > 0) {
        await pool.query(
          `UPDATE products SET packs = jsonb_set(jsonb_set(packs, ARRAY[$2::text, 'mrp'], to_jsonb($3::numeric), true), ARRAY[$2::text, 'mrpSource'], $4::jsonb, true), updated_at = now() WHERE id = $1 AND COALESCE((packs -> $2::int ->> 'mrp')::numeric, 0) = 0`,
          [item.id, String(index), pack.mrp, JSON.stringify(pack.mrpSource)]
        )
      }
    }
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)
    await pool.query('INSERT INTO admins (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING', [process.env.ADMIN_EMAIL, hash])
  }
}
function auth(req: express.Request, res: express.Response, next: express.NextFunction) {
  try { const token = req.headers.authorization?.replace(/^Bearer\s+/i, ''); if (!token || !jwtSecret) throw new Error(); jwt.verify(token, jwtSecret); next() } catch { res.status(401).json({ error: 'Unauthorized' }) }
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  const result = await pool.query('SELECT id, email, password_hash FROM admins WHERE email = $1', [email])
  const admin = result.rows[0]
  if (!admin || !(await bcrypt.compare(String(password ?? ''), admin.password_hash)) || !jwtSecret) return res.status(401).json({ error: 'Invalid credentials' })
  res.json({ token: jwt.sign({ sub: admin.id, email: admin.email }, jwtSecret, { expiresIn: '8h' }) })
})
app.post('/api/customer-profiles', async (req, res) => {
  const customerName = String(req.body?.name ?? '').trim()
  const phone = String(req.body?.phone ?? '').trim()
  const address = String(req.body?.address ?? '').trim()
  if (!customerName || customerName.length > 120 || !phone || phone.length > 30 || !address || address.length > 600) {
    return res.status(400).json({ error: 'Enter a name, mobile number, and delivery address.' })
  }
  const result = await pool.query(
    'INSERT INTO customer_profiles (customer_name, phone, address) VALUES ($1, $2, $3) RETURNING id, customer_name, phone, address, created_at',
    [customerName, phone, address]
  )
  res.status(201).json(result.rows[0])
})
app.get('/api/admin/customer-profiles', auth, async (_req, res) => {
  res.json((await pool.query('SELECT id, customer_name, phone, address, created_at FROM customer_profiles ORDER BY created_at DESC')).rows)
})
app.post('/api/orders', async (req, res) => {
  const customerName = String(req.body?.customerName ?? '').trim()
  const phone = String(req.body?.phone ?? '').trim()
  const address = String(req.body?.address ?? '').trim()
  const requestedItems = req.body?.items
  if (!customerName || customerName.length > 120 || !phone || phone.length > 30 || !address || address.length > 600 || !Array.isArray(requestedItems) || !requestedItems.length || requestedItems.length > 100) {
    return res.status(400).json({ error: 'Enter valid customer details and at least one item.' })
  }
  const items: Array<{ productId: string; packId: string; product: string; pack: string; rate: string; quantity: number; price: number; lineTotal: number }> = []
  let total = 0
  for (const requested of requestedItems) {
    const productId = String(requested?.productId ?? '')
    const packId = String(requested?.packId ?? '')
    const quantity = Number(requested?.quantity)
    if (!productId || !packId || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000) return res.status(400).json({ error: 'An order item is invalid.' })
    const found = await pool.query("SELECT id, name, brand, packs FROM products WHERE id = $1 AND status = 'published'", [productId])
    const product = found.rows[0]
    const pack = product?.packs?.find((entry: any) => String(entry.id) === packId)
    const price = Number(pack?.price)
    if (!product || !pack || !Number.isFinite(price) || price <= 0) return res.status(409).json({ error: 'A product is no longer available at the listed price. Refresh the catalogue and try again.' })
    const lineTotal = Math.round(price * quantity * 100) / 100
    items.push({ productId, packId, product: `${product.brand} ${product.name}`, pack: String(pack.sizeLabel || pack.packingText || 'Pack'), rate: 'wholesale', quantity, price, lineTotal })
    total += lineTotal
  }
  total = Math.round(total * 100) / 100
  const result = await pool.query(
    "INSERT INTO orders (customer_name, phone, address, items, total, payment_method) VALUES ($1, $2, $3, $4, $5, 'cash_on_delivery') RETURNING id, status, payment_method, created_at",
    [customerName, phone, address, JSON.stringify(items), total]
  )
  try {
    const updatedProfile = await pool.query('UPDATE customer_profiles SET customer_name=$1, address=$3, created_at=now() WHERE phone=$2', [customerName, phone, address])
    if (!updatedProfile.rowCount) await pool.query('INSERT INTO customer_profiles (customer_name, phone, address) VALUES ($1, $2, $3)', [customerName, phone, address])
  } catch (error) {
    console.error('Order saved, but customer profile update failed:', error)
  }
  res.status(201).json({ ...result.rows[0], total })
})
app.get('/api/products', async (_req, res) => { const rows = (await pool.query("SELECT id,name,brand,category,packs,status,metadata FROM products WHERE status='published' ORDER BY CASE WHEN id ~ '^[0-9]+$' THEN 0 ELSE 1 END, CASE WHEN id ~ '^[0-9]+$' THEN id::integer ELSE 2147483647 END, name")).rows; res.set('Cache-Control', 'no-store'); res.json(rows.map(item => ({ ...item, featured: item.metadata?.featured ?? item.packs?.[0]?.id, description: item.metadata?.description ?? '', source: item.metadata?.source }))) })
app.get('/api/admin/orders', auth, async (_req, res) => res.json((await pool.query('SELECT * FROM orders ORDER BY created_at DESC')).rows))
app.patch('/api/admin/orders/:id', auth, async (req, res) => { const status = String(req.body?.status ?? ''); if (!['pending', 'confirmed', 'delivered', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid order status' }); const result = await pool.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]); res.json(result.rows[0] ?? null) })
app.get('/api/admin/products', auth, async (_req, res) => { const rows = (await pool.query('SELECT id,name,brand,category,packs,status,metadata FROM products ORDER BY id')).rows; res.json(rows.map(item => ({ ...item, featured: item.metadata?.featured ?? item.packs?.[0]?.id, description: item.metadata?.description ?? '', source: item.metadata?.source, excelRow: item.metadata?.excelRow, photoStatus: item.metadata?.photoStatus, photoNote: item.metadata?.photoNote, originalItem: item.metadata?.originalItem, priceCheck: item.metadata?.priceCheck }))) })
app.post('/api/admin/products', auth, async (req, res) => {
  const name = String(req.body?.name ?? '').trim()
  const brand = String(req.body?.brand ?? '').trim()
  const category = String(req.body?.category ?? 'pantry')
  const amount = Number(req.body?.amount)
  const unit = String(req.body?.unit ?? '')
  const rate = Number(req.body?.rate)
  const mrp = Number(req.body?.mrp)
  const piecesPerCarton = req.body?.piecesPerCarton == null || req.body.piecesPerCarton === '' ? null : Number(req.body.piecesPerCarton)
  const image = String(req.body?.image ?? '')
  const allowedUnits = ['g', 'kg', 'ml', 'L', 'pieces']
  const allowedCategories = ['staples', 'oils', 'dairy', 'care', 'snacks', 'beverages', 'household', 'beauty', 'pantry', 'wellness']
  if (!name || name.length > 160 || !brand || brand.length > 100 || !allowedCategories.includes(category) || !Number.isFinite(amount) || amount <= 0 || !allowedUnits.includes(unit) || !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(mrp) || mrp <= 0 || !image.startsWith('data:image/') || image.length > 8_000_000 || (piecesPerCarton !== null && (!Number.isInteger(piecesPerCarton) || piecesPerCarton < 1))) {
    return res.status(400).json({ error: 'Enter a product name, brand, photo, pack quantity, MRP, and selling rate.' })
  }
  const id = `manual-${randomUUID()}`
  const packId = `${id}-pack1`
  const sizeLabel = `${amount} ${unit}`
  const product = {
    id, name, brand, category, status: 'published', featured: packId, description: '',
    packs: [{ id: packId, amount, unit, piecesPerCarton, sizeLabel, packingText: piecesPerCarton ? `${piecesPerCarton} pieces per carton` : '', mrp, price: rate, wholesale: null, image }]
  }
  const metadata = { manual: true, featured: packId, description: '' }
  await pool.query(
    "INSERT INTO products (id, name, brand, category, packs, status, metadata) VALUES ($1, $2, $3, $4, $5, 'published', $6)",
    [id, name, brand, category, JSON.stringify(product.packs), JSON.stringify(metadata)]
  )
  res.status(201).json(product)
})
app.put('/api/admin/products/:id', auth, async (req, res) => { const result = await pool.query('UPDATE products SET packs = $1, updated_at = now() WHERE id = $2 RETURNING *', [JSON.stringify(req.body.packs), req.params.id]); res.json(result.rows[0] ?? null) })
app.put('/api/admin/products', auth, async (req, res) => {
  const items = Array.isArray(req.body) ? req.body : []
  if (!items.length || items.length > 5000 || items.some(item => !item || typeof item.id !== 'string' || !item.id || typeof item.name !== 'string' || !Array.isArray(item.packs) || !['published', 'draft'].includes(item.status ?? 'published'))) {
    return res.status(400).json({ error: 'The catalogue update is empty or contains an invalid product.' })
  }
  const client = await pool.connect()
  try {
    const rows = items.map(item => ({
      id: item.id,
      name: item.name.trim(),
      brand: item.brand,
      category: item.category,
      packs: item.packs,
      status: item.status ?? 'published',
      metadata: { serial: item.serial, excelRow: item.excelRow, photoStatus: item.photoStatus, photoNote: item.photoNote, originalItem: item.originalItem, priceCheck: item.priceCheck, featured: item.featured, description: item.description, manual: String(item.id).startsWith('manual-') }
    }))
    const result = await client.query(
      `INSERT INTO products (id, name, brand, category, packs, status, metadata)
       SELECT id, name, brand, category, packs, status, metadata
       FROM jsonb_to_recordset($1::jsonb) AS row_data(id text, name text, brand text, category text, packs jsonb, status text, metadata jsonb)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, brand=EXCLUDED.brand, category=EXCLUDED.category, packs=EXCLUDED.packs, status=EXCLUDED.status, metadata=EXCLUDED.metadata, updated_at=now()
       RETURNING id, name, brand, category, packs, status, metadata`,
      [JSON.stringify(rows)]
    )
    res.json({ saved: result.rowCount, products: result.rows.map(item => ({ ...item, featured: item.metadata?.featured ?? item.packs?.[0]?.id, description: item.metadata?.description ?? '', source: item.metadata?.source, excelRow: item.metadata?.excelRow, photoStatus: item.metadata?.photoStatus, photoNote: item.metadata?.photoNote, originalItem: item.metadata?.originalItem, priceCheck: item.metadata?.priceCheck })) })
  } catch (error) {
    console.error('Catalogue save failed:', error)
    res.status(500).json({ error: 'Could not save products.' })
  } finally {
    client.release()
  }
})

ensureSchema().then(() => app.listen(port, () => console.log(`API listening on ${port}`))).catch(error => { console.error(error); process.exit(1) })
