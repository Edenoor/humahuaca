CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  cuit TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  cuit TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendors (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  commission_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Si un vendedor puede tener varios clientes (y viceversa), N:N
CREATE TABLE IF NOT EXISTS vendor_clients (
  vendor_id INT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  client_id INT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (vendor_id, client_id)
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku TEXT UNIQUE,
  name TEXT NOT NULL,
  brand TEXT,
  size_ml INT,
  unit TEXT NOT NULL DEFAULT 'unit', -- unit, pack, box, etc.
  returnable BOOLEAN NOT NULL DEFAULT FALSE,
  cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Movimientos de stock (IN/OUT/ADJUST)
CREATE TABLE IF NOT EXISTS stock_movements (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK (type IN ('IN','OUT','ADJUST')),
  qty NUMERIC(12,3) NOT NULL CHECK (qty > 0),
  unit_cost NUMERIC(12,2),
  supplier_id INT REFERENCES suppliers(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- === PRODUCT BATCHES (lotes con vencimiento) ===
CREATE TABLE IF NOT EXISTS product_batches (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  supplier_id INT REFERENCES suppliers(id) ON DELETE SET NULL,
  batch_code TEXT,
  expires_at DATE,
  received_at DATE NOT NULL DEFAULT CURRENT_DATE,
  unit_cost NUMERIC(12,2),
  qty_received NUMERIC(12,3) NOT NULL CHECK (qty_received > 0),
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_batches_product_id ON product_batches(product_id);
CREATE INDEX IF NOT EXISTS idx_batches_expires_at ON product_batches(expires_at);


-- Vista simple: stock actual por producto (sum(IN)+sum(ADJUST)-sum(OUT))
CREATE OR REPLACE VIEW v_stock_summary AS
SELECT
  p.id AS product_id,
  p.name,
  COALESCE(SUM(
    CASE
      WHEN sm.type = 'IN' THEN sm.qty
      WHEN sm.type = 'OUT' THEN -sm.qty
      WHEN sm.type = 'ADJUST' THEN sm.qty
      ELSE 0
    END
  ), 0) AS stock
FROM products p
LEFT JOIN stock_movements sm ON sm.product_id = p.id
GROUP BY p.id, p.name;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS min_stock NUMERIC(12,3) NOT NULL DEFAULT 0;
