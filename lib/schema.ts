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
  ['Chevrolet', 'Cobalt', 2013, null], ['Chevrolet', 'Gentra', 2013, null], ['Chevrolet', 'Lacetti', 2008, 2013],
  ['Chevrolet', 'Nexia 3', 2016, 2022], ['Chevrolet', 'Spark', 2010, 2022], ['Chevrolet', 'Malibu', 2012, null],
  ['Chevrolet', 'Captiva', 2008, null], ['Chevrolet', 'Tracker', 2019, null], ['Chevrolet', 'Onix', 2023, null],
  ['Chevrolet', 'Monza', 2022, null], ['Chevrolet', 'Damas', 1996, null], ['Chevrolet', 'Labo', 2014, null],
  ['Daewoo', 'Nexia', 1996, 2008], ['Daewoo', 'Nexia 2', 2008, 2016], ['Daewoo', 'Matiz', 2001, 2018],
  ['Hyundai', 'Sonata', 2010, null], ['Hyundai', 'Elantra', 2010, null], ['Kia', 'K5', 2010, null],
  ['Kia', 'Seltos', 2019, null], ['BYD', 'Song Plus', 2021, null], ['BYD', 'Chazor', 2022, null],
  ['Lada', 'Vesta', 2015, null], ['Lada', 'Granta', 2011, null],
]

type Seed = [Category, string, string, number, string[] | null]
const PRODUCTS: Seed[] = [
  ['brakes', 'Oldingi tormoz kolodkalari', 'Передние тормозные колодки', 185000, ['Cobalt', 'Gentra', 'Lacetti']],
  ['brakes', 'Oldingi tormoz diski', 'Передний тормозной диск', 320000, ['Cobalt', 'Nexia 3']],
  ['brakes', 'Orqa tormoz kolodkalari', 'Задние тормозные колодки', 140000, ['Spark', 'Matiz', 'Damas']],
  ['filters', 'Moy filtri', 'Масляный фильтр', 35000, ['Cobalt', 'Gentra', 'Lacetti', 'Nexia 3', 'Spark']],
  ['filters', 'Havo filtri', 'Воздушный фильтр', 45000, ['Cobalt', 'Gentra']],
  ['filters', 'Salon filtri', 'Салонный фильтр', 50000, ['Malibu', 'Tracker', 'Onix']],
  ['engine', "Svecha to'plami, 4 dona", 'Комплект свечей, 4 шт.', 160000, ['Cobalt', 'Gentra', 'Lacetti', 'Nexia 3']],
  ['engine', "GRM tasmasi to'plami", 'Комплект ремня ГРМ', 420000, ['Gentra', 'Lacetti', 'Nexia 2']],
  ['suspension', 'Oldingi amortizator', 'Передний амортизатор', 480000, ['Cobalt', 'Nexia 3']],
  ['suspension', 'Orqa amortizator', 'Задний амортизатор', 390000, ['Gentra', 'Lacetti']],
  ['electric', 'Akkumulyator 60 Ah', 'Аккумулятор 60 Ач', 780000, null],
  ['electric', 'Generator', 'Генератор', 1250000, ['Nexia', 'Nexia 2']],
  ['oils', 'Motor moyi 5W-30, 4 l', 'Моторное масло 5W-30, 4 л', 290000, null],
  ['oils', 'Antifriz, 5 l', 'Антифриз, 5 л', 120000, null],
  ['body', 'Oldingi fara, chap', 'Передняя фара, левая', 950000, ['Cobalt']],
  ['body', 'Yon oyna, o\'ng', 'Боковое зеркало, правое', 360000, ['Spark']],
  ['tires', 'Yozgi shina 185/65 R15', 'Летняя шина 185/65 R15', 560000, ['Cobalt', 'Gentra', 'Nexia 3']],
  ['tires', "Qotirma disk R15", 'Литой диск R15', 890000, ['Cobalt', 'Gentra']],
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
