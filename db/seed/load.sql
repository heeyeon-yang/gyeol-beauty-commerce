-- psql -f db/seed/load.sql  (db/seed/out/*.csv 를 먼저 만들어 둘 것)
\set ON_ERROR_STOP on
\copy brands FROM 'seed/out/brands.csv' CSV HEADER
\copy categories FROM 'seed/out/categories.csv' CSV HEADER
\copy ingredients FROM 'seed/out/ingredients.csv' CSV HEADER
\copy products (product_id,brand_id,category_id,name,line_name,description,list_price,sale_percent,volume,skin_types,concerns,tone,season,shade_hex,status,is_new,tags,rating_avg,review_count,image_key,launched_at) FROM 'seed/out/products.csv' CSV HEADER
\copy skus FROM 'seed/out/skus.csv' CSV HEADER
\copy product_ingredients FROM 'seed/out/product_ingredients.csv' CSV HEADER
\copy warehouses FROM 'seed/out/warehouses.csv' CSV HEADER
\copy inventory FROM 'seed/out/inventory.csv' CSV HEADER
\copy members FROM 'seed/out/members.csv' CSV HEADER
\copy orders FROM 'seed/out/orders.csv' CSV HEADER
\copy order_items FROM 'seed/out/order_items.csv' CSV HEADER
\copy reviews (product_id,member_id,rating,skin_type,body,created_at) FROM 'seed/out/reviews.csv' CSV HEADER
\copy sephora.products FROM 'seed/out/sephora_products.csv' CSV HEADER
\copy sephora.reviews FROM 'seed/out/sephora_reviews.csv' CSV HEADER
\copy reviews (product_id,member_id,rating,skin_type,title,title_ko,body,body_ko,created_at,source,sephora_review_no) FROM 'seed/out/reviews_sephora.csv' CSV HEADER
\copy faq (category,question,answer) FROM 'seed/out/faq.csv' CSV HEADER
SELECT setval(pg_get_serial_sequence('brands','brand_id'), (SELECT max(brand_id) FROM brands));
SELECT setval(pg_get_serial_sequence('categories','category_id'), (SELECT max(category_id) FROM categories));
SELECT setval(pg_get_serial_sequence('ingredients','ingredient_id'), (SELECT max(ingredient_id) FROM ingredients));
ANALYZE;
