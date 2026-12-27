-- V11__boarding_checklist.sql
-- Boarding Facilities packing checklist (Admin-managed content behind the
-- public CampusLife/BoardingChecklist.jsx page). Replaces the localStorage
-- "content" store in AdminPortal/boardingChecklistStore.js — categories and
-- items now live here so an Admin's edit on one device shows up for every
-- visitor, and seeded below with the content the school originally
-- supplied via CampusLife/boardingChecklistData.js so nothing is lost.

BEGIN;

CREATE TABLE boarding_checklist_category (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  gender text NOT NULL CHECK (gender IN ('boys', 'girls')),
  category_key text NOT NULL,
  icon text,
  title text NOT NULL,
  position int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_boarding_checklist_category_gender ON boarding_checklist_category(gender, position);

CREATE TABLE boarding_checklist_item (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id uuid NOT NULL REFERENCES boarding_checklist_category(id) ON DELETE CASCADE,
  label text NOT NULL,
  qty int,
  note text,
  colors jsonb,
  buy_at_school boolean NOT NULL DEFAULT false,
  position int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_boarding_checklist_item_category ON boarding_checklist_item(category_id, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'essentials', '🎒', 'Essentials', 0)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Active NHIS card', NULL::int, 'Must be valid for the term', NULL::jsonb, FALSE, 0),
  ('Suitcase', 1::int, NULL, NULL::jsonb, FALSE, 1),
  ('Chop box', 1::int, 'Plastic or wooden', NULL::jsonb, FALSE, 2),
  ('Portable rechargeable lamp', 1::int, NULL, NULL::jsonb, FALSE, 3)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'bedding', '🛏️', 'Bedding', 1)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Blanket', 1::int, NULL, NULL::jsonb, FALSE, 0),
  ('Student bed spreads', 3::int, '1 white, 1 sea blue, 1 brown', '["white","sea blue","brown"]'::jsonb, FALSE, 1),
  ('Pillowcases', 3::int, '1 white, 1 sea blue, 1 brown', '["white","sea blue","brown"]'::jsonb, FALSE, 2),
  ('Mosquito net', 1::int, NULL, NULL::jsonb, FALSE, 3),
  ('Insect repellent', NULL::int, NULL, NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'uniforms', '🎓', 'School uniforms', 2)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('All school uniforms', NULL::int, 'Including sportswear and school vest', NULL::jsonb, TRUE, 0),
  ('House jerseys', 2::int, NULL, NULL::jsonb, TRUE, 1),
  ('Plain white Lacoste shirts', 2::int, 'For dining and prep', NULL::jsonb, FALSE, 2),
  ('Brown khaki trousers', 2::int, NULL, NULL::jsonb, FALSE, 3),
  ('Pair of black shorts', 1::int, 'For grounds work', NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'dining', '🍽️', 'Dining', 3)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Set of cutlery', 1::int, NULL, NULL::jsonb, FALSE, 0),
  ('Plastic dining set', NULL::int, '1 cereal bowl, 1 cup, 1 flat plate, 1 deep bowl', NULL::jsonb, FALSE, 1),
  ('Napkin', 1::int, NULL, NULL::jsonb, FALSE, 2),
  ('Sponge and soap', NULL::int, 'For washing the dining set', NULL::jsonb, FALSE, 3)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'church', '⛪', 'Church & outdoor wear', 4)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Pair of black trousers', 1::int, 'For church service', NULL::jsonb, FALSE, 0),
  ('White long-sleeved shirt', 1::int, 'For church service', NULL::jsonb, FALSE, 1),
  ('Pair of leather shoes', 1::int, 'Black or brown, for church', NULL::jsonb, FALSE, 2),
  ('Belt', 1::int, 'Black or brown', NULL::jsonb, FALSE, 3),
  ('Umbrella or raincoat', NULL::int, NULL, NULL::jsonb, FALSE, 4),
  ('Sweater', 1::int, NULL, NULL::jsonb, FALSE, 5)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'toiletries', '🧴', 'Toiletries & grooming', 5)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Bath towels', 2::int, 'Student size', NULL::jsonb, FALSE, 0),
  ('Sponge bag', NULL::int, 'Toilet soap, toilet rolls, tissues, toothpaste and toothbrush, shaving stick, deodorant, body splash, sponge', NULL::jsonb, FALSE, 1),
  ('Comb and hair brush', NULL::int, NULL, NULL::jsonb, FALSE, 2),
  ('Shoe polish', NULL::int, NULL, NULL::jsonb, FALSE, 3)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'footwear', '👞', 'Footwear', 6)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Other pairs of school shoes', 2::int, NULL, NULL::jsonb, FALSE, 0),
  ('Pair of bathroom sandals', 1::int, NULL, NULL::jsonb, FALSE, 1)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'laundry', '🧺', 'Laundry & room care', 7)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Laundry buckets', 2::int, NULL, NULL::jsonb, FALSE, 0),
  ('Pressing iron', 1::int, NULL, NULL::jsonb, FALSE, 1),
  ('Clothes pegs and hangers', NULL::int, NULL, NULL::jsonb, FALSE, 2),
  ('Scrubbing brush and duster', NULL::int, NULL, NULL::jsonb, FALSE, 3)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('boys', 'underwear', '🩲', 'Underwear & nightwear', 8)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Pair of pyjamas', 1::int, NULL, NULL::jsonb, FALSE, 0),
  ('Underwear or boxer shorts', 4::int, NULL, NULL::jsonb, FALSE, 1),
  ('Pairs of socks', 3::int, '2 white, 1 black', '["white","white","black"]'::jsonb, FALSE, 2),
  ('White singlets', 3::int, NULL, NULL::jsonb, FALSE, 3),
  ('Handkerchiefs or face towel', NULL::int, NULL, NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'essentials', '🎒', 'Essentials', 0)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Active NHIS card', NULL::int, 'National Health Insurance', NULL::jsonb, FALSE, 0),
  ('Suitcase', NULL::int, NULL, NULL::jsonb, FALSE, 1),
  ('Chop box', NULL::int, NULL, NULL::jsonb, FALSE, 2),
  ('Portable rechargeable lamp', NULL::int, NULL, NULL::jsonb, FALSE, 3),
  ('Bible or Quran', NULL::int, NULL, NULL::jsonb, FALSE, 4),
  ('Water bottle', NULL::int, NULL, NULL::jsonb, FALSE, 5),
  ('Provisions', NULL::int, 'Based on your child''s needs', NULL::jsonb, FALSE, 6)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'bedding', '🛏️', 'Bedding', 1)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Coloured bedsheet', 1::int, NULL, NULL::jsonb, FALSE, 0),
  ('Bedsheets', 2::int, '1 blue, 1 white', '["blue","white"]'::jsonb, FALSE, 1),
  ('Pillowcases', 2::int, NULL, NULL::jsonb, FALSE, 2),
  ('Cover cloths', NULL::int, NULL, NULL::jsonb, FALSE, 3),
  ('White lace', NULL::int, 'For covering items', NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'clothing', '👚', 'Clothing', 2)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Favourite tops', 3::int, 'For the boarding house', NULL::jsonb, FALSE, 0),
  ('Favourite skirts or trousers', 3::int, 'For the boarding house. See the dress code below', NULL::jsonb, FALSE, 1),
  ('Jogging suits', 2::int, NULL, NULL::jsonb, FALSE, 2),
  ('Nightgown or nightwear', NULL::int, NULL, NULL::jsonb, FALSE, 3),
  ('Check', NULL::int, 'Yellow, pink and green', '["yellow","pink","green"]'::jsonb, FALSE, 4),
  ('Socks', NULL::int, NULL, NULL::jsonb, FALSE, 5),
  ('Sweater', NULL::int, NULL, NULL::jsonb, FALSE, 6),
  ('Raincoat or umbrella', NULL::int, NULL, NULL::jsonb, FALSE, 7)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'dining', '🍽️', 'Dining', 3)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Bowls', 2::int, 'Soup dishes', NULL::jsonb, FALSE, 0),
  ('Plastic plates', 2::int, NULL, NULL::jsonb, FALSE, 1),
  ('Cutlery set', 1::int, NULL, NULL::jsonb, FALSE, 2)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'church', '⛪', 'Church wear', 4)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('White shirts', 2::int, 'For church', NULL::jsonb, FALSE, 0),
  ('Black skirts', 2::int, NULL, NULL::jsonb, FALSE, 1),
  ('Pairs of flats or heels', 2::int, 'For church', NULL::jsonb, FALSE, 2)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'toiletries', '🧴', 'Toiletries & health', 5)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Towels', 2::int, NULL, NULL::jsonb, FALSE, 0),
  ('Toothbrush and toothpaste', NULL::int, NULL, NULL::jsonb, FALSE, 1),
  ('Hairbrush or comb', NULL::int, NULL, NULL::jsonb, FALSE, 2),
  ('Toilet roll and tissue', NULL::int, NULL, NULL::jsonb, FALSE, 3),
  ('Soap dish', NULL::int, NULL, NULL::jsonb, FALSE, 4),
  ('Small first aid kit', 1::int, NULL, NULL::jsonb, FALSE, 5)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'footwear', '👞', 'Footwear', 6)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Pairs of school shoes', 2::int, NULL, NULL::jsonb, FALSE, 0),
  ('Sneakers', NULL::int, 'For sports', NULL::jsonb, FALSE, 1),
  ('Pairs of sandals', 2::int, NULL, NULL::jsonb, FALSE, 2),
  ('Pair of flip-flops', 1::int, 'For the bathroom', NULL::jsonb, FALSE, 3),
  ('Pair of slippers (Atiaa)', 1::int, NULL, NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

WITH c AS (
  INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
  VALUES ('girls', 'laundry', '🧺', 'Laundry & room care', 7)
  RETURNING id
)
INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
SELECT c.id, v.label, v.qty, v.note, v.colors, v.buy_at_school, v.position
FROM c, (VALUES
  ('Plastic buckets', 2::int, NULL, NULL::jsonb, FALSE, 0),
  ('Pail', 1::int, NULL, NULL::jsonb, FALSE, 1),
  ('Bags for drying clothes', NULL::int, NULL, NULL::jsonb, FALSE, 2),
  ('Electric iron', 1::int, NULL, NULL::jsonb, FALSE, 3),
  ('Sewing kit', 1::int, NULL, NULL::jsonb, FALSE, 4)
) AS v(label, qty, note, colors, buy_at_school, position);

COMMIT;
