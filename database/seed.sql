-- Initial operating city. Coordinates are approximate: verify on OpenStreetMap before launch.
INSERT INTO cities (name, slug, district, state, country, center_latitude, center_longitude)
VALUES ('Haldwani', 'haldwani', 'Nainital', 'Uttarakhand', 'India', 29.218300, 79.513000);

-- One sample area only. Verify PIN code, radius and fee; add more through the admin panel later.
INSERT INTO delivery_areas (city_id, name, pincode, center_latitude, center_longitude, radius_km, delivery_fee)
SELECT id, 'Haldwani Central (sample)', '263139', 29.218300, 79.513000, 5.00, 30.00
FROM cities WHERE slug = 'haldwani';
