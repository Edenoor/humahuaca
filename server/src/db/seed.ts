import { q } from "./query";

export async function seedDb(): Promise<void> {
  // Solo inserta si no hay productos
  const rows = await q<{ count: string }>(`SELECT COUNT(*)::text as count FROM products`);
  const count = Number(rows[0]?.count ?? "0");
  if (count > 0) {
    console.log("Seed skipped (products already exist).");
    return;
  }

  await q(
    `INSERT INTO products (sku, name, brand, size_ml, unit, returnable, cost, price, active)
     VALUES
      ('COCA-500','Coca-Cola 500ml','Coca-Cola',500,'unit',false,450,900,true),
      ('COCA-LIGHT-500','Coca Light 500ml','Coca-Cola',500,'unit',false,450,900,true),
      ('COCA-ZERO-500','Coca Zero 500ml','Coca-Cola',500,'unit',false,450,900,true),
      ('QUILMES-1L','Quilmes 1L','Quilmes',1000,'unit',true,700,1400,true),
      ('QUILMES-LATA','Quilmes Lata 473ml','Quilmes',473,'unit',false,600,1200,true),
      ('QUILMES-CAJON','Quilmes Cajón (12u)','Quilmes',NULL,'box',true,8000,12000,true)`
  );

  console.log("Seed OK (demo products inserted).");
}
