import type { PoolClient } from 'pg'
import type { Category } from './types'

export const SCHEMA = `
CREATE TABLE settings (id int PRIMARY KEY CHECK (id = 1), data jsonb NOT NULL);
CREATE TABLE car_models (
  id serial PRIMARY KEY, brand text NOT NULL, model text NOT NULL,
  year_from int NOT NULL, year_to int, UNIQUE (brand, model)
);
CREATE TABLE images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), mime text NOT NULL, data bytea NOT NULL,
  private boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE products (
  id serial PRIMARY KEY, category text NOT NULL,
  name_uz text NOT NULL, name_ru text NOT NULL DEFAULT '',
  desc_uz text NOT NULL DEFAULT '', desc_ru text NOT NULL DEFAULT '',
  maker text NOT NULL DEFAULT '', sku text NOT NULL DEFAULT '',
  price bigint NOT NULL CHECK (price > 0),
  in_stock boolean NOT NULL DEFAULT true, universal boolean NOT NULL DEFAULT false,
  images uuid[] NOT NULL DEFAULT '{}', is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_category ON products (category);
CREATE TABLE product_cars (
  product_id int NOT NULL REFERENCES products ON DELETE CASCADE,
  model_id int NOT NULL REFERENCES car_models ON DELETE CASCADE,
  year_from int, year_to int, PRIMARY KEY (product_id, model_id)
);
CREATE INDEX product_cars_model ON product_cars (model_id);
CREATE SEQUENCE order_no START 1001;
CREATE TABLE orders (
  id int PRIMARY KEY DEFAULT nextval('order_no'), client_key uuid NOT NULL UNIQUE,
  user_id bigint NOT NULL, username text NOT NULL DEFAULT '',
  customer_name text NOT NULL, phone text NOT NULL, address text NOT NULL,
  lat double precision, lng double precision, comment text NOT NULL DEFAULT '', car text NOT NULL DEFAULT '',
  payment text NOT NULL, items jsonb NOT NULL,
  subtotal bigint NOT NULL, delivery bigint, total bigint NOT NULL,
  status text NOT NULL DEFAULT 'new', receipt_id uuid REFERENCES images,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user ON orders (user_id, created_at);
`

const CARS: [string, string, number, number | null][] = [
  ['Toyota', 'Camry', 1996, null], ['Toyota', 'Corolla', 1996, null], ['Toyota', 'RAV4', 1996, null],
  ['Toyota', 'Highlander', 2001, null], ['Toyota', 'Prado', 1996, null], ['Toyota', 'Prius', 2003, null],
  ['Toyota', 'Ipsum', 1996, 2009], ['Toyota', 'Estima', 2000, 2019], ['Toyota', 'Alphard', 2002, null],
  ['Honda', 'Fit', 2001, null], ['Honda', 'CR-V', 1996, null], ['Honda', 'Accord', 1998, null],
  ['Honda', 'Odyssey', 1999, null], ['Honda', 'Stepwgn', 1996, null],
  ['Hyundai', 'Sonata', 2005, null], ['Hyundai', 'Elantra', 2006, null], ['Hyundai', 'Tucson', 2004, null],
  ['Hyundai', 'Santa Fe', 2001, null], ['Hyundai', 'Porter', 2004, null],
  ['Kia', 'K5', 2010, null], ['Kia', 'Sportage', 2005, null], ['Kia', 'Morning', 2004, null],
  ['Lexus', 'RX', 1998, null], ['Lexus', 'GX', 2002, null], ['Lexus', 'ES', 2001, null],
  ['Mercedes-Benz', 'C-Class', 1996, null], ['Mercedes-Benz', 'E-Class', 1996, null], ['Mercedes-Benz', 'Sprinter', 1996, null],
  ['BMW', '5 Series', 1996, null], ['BMW', 'X5', 2000, null],
  ['Volkswagen', 'Golf', 1992, null], ['Volkswagen', 'Passat', 1994, null], ['Audi', 'A6', 1995, null],
  ['Subaru', 'Forester', 1997, null], ['Subaru', 'Outback', 1999, null], ['Mazda', 'Demio', 1996, 2019],
  ['Nissan', 'X-Trail', 2001, null], ['Daewoo', 'Matiz', 1998, 2018], ['Daewoo', 'Nexia', 1996, 2016],
  ['Chevrolet', 'Cobalt', 2013, null], ['Chevrolet', 'Lacetti', 2004, 2013], ['Chevrolet', 'Spark', 2010, 2022],
  ['BYD', 'Song Plus', 2021, null], ['Lada', 'Niva', 1990, null], ['Lada', 'Granta', 2011, null],
]

type Seed = [Category, string, string, number, string[] | null]
const PRODUCTS: Seed[] = [
  ['brakes', 'Oldingi tormoz kolodkalari', 'Передние тормозные колодки', 1500, ['Camry', 'Corolla', 'RAV4']],
  ['brakes', 'Oldingi tormoz diski', 'Передний тормозной диск', 2800, ['Camry', 'Highlander']],
  ['brakes', 'Orqa tormoz kolodkalari', 'Задние тормозные колодки', 1200, ['Fit', 'Demio', 'Matiz']],
  ['filters', 'Moy filtri', 'Масляный фильтр', 350, ['Camry', 'Corolla', 'Prius', 'Fit', 'Sonata']],
  ['filters', 'Havo filtri', 'Воздушный фильтр', 450, ['Sonata', 'Elantra', 'K5']],
  ['filters', 'Salon filtri', 'Салонный фильтр', 500, ['RAV4', 'CR-V', 'Tucson']],
  ['engine', "Svecha to'plami, 4 dona", 'Комплект свечей, 4 шт.', 1400, ['Camry', 'RAV4', 'Fit', 'Accord']],
  ['engine', "GRM tasmasi to'plami", 'Комплект ремня ГРМ', 3800, ['Forester', 'Outback', 'Passat']],
  ['suspension', 'Oldingi amortizator', 'Передний амортизатор', 4500, ['Fit', 'Stepwgn', 'Odyssey']],
  ['suspension', 'Orqa amortizator', 'Задний амортизатор', 3600, ['Golf', 'Passat']],
  ['electric', 'Akkumulyator 60 Ah', 'Аккумулятор 60 Ач', 5500, null],
  ['electric', 'Generator', 'Генератор', 9500, ['E-Class', 'C-Class']],
  ['oils', 'Motor moyi 5W-30, 4 l', 'Моторное масло 5W-30, 4 л', 2600, null],
  ['oils', 'Antifriz, 5 l', 'Антифриз, 5 л', 900, null],
  ['body', 'Oldingi fara, chap', 'Передняя фара, левая', 8500, ['Camry']],
  ['body', 'Yon oyna, o\'ng', 'Боковое зеркало, правое', 3200, ['Fit']],
  ['tires', 'Yozgi shina 185/65 R15', 'Летняя шина 185/65 R15', 4800, ['Corolla', 'Prius', 'Elantra', 'Cobalt']],
  ['tires', "Qotirma disk R15", 'Литой диск R15', 7000, ['Camry', 'Accord']],
]

export async function seed(c: PoolClient) {
  await c.query('INSERT INTO settings VALUES (1, $1)', [JSON.stringify({ shop_name: 'Avto Zapchast' })])
  const ids = new Map<string, number>()
  for (const [brand, model, from, to] of CARS) {
    const { rows } = await c.query(
      'INSERT INTO car_models (brand, model, year_from, year_to) VALUES ($1,$2,$3,$4) RETURNING id',
      [brand, model, from, to],
    )
    ids.set(model, rows[0].id)
  }
  for (const [i, [category, uz, ru, price, cars]] of PRODUCTS.entries()) {
    const { rows } = await c.query(
      `INSERT INTO products (category, name_uz, name_ru, desc_uz, desc_ru, sku, price, universal, is_sample)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true) RETURNING id`,
      [category, uz, ru, "Bu namunaviy mahsulot. Uni admin bo'limida tahrirlang yoki o'chiring.",
        'Это пример товара. Измените или удалите его в разделе администратора.',
        `NAMUNA-${String(i + 1).padStart(2, '0')}`, price, !cars],
    )
    for (const m of cars ?? [])
      await c.query('INSERT INTO product_cars (product_id, model_id) VALUES ($1,$2)', [rows[0].id, ids.get(m)])
  }
}
