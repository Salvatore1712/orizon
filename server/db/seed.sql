-- ORIZON, sample data
-- orizon's sustainable trips
INSERT INTO products(name)
VALUES (
        'Rural Japan: Kumano Kodo and minshuku hospitality'
    ),
    (
        'Vietnam: the Mekong Delta with local communities'
    ),
    (
        'Peru: Sacred Valley and Andean textile cooperatives'
    ),
    (
        'Costa Rica: forests, turtles and regenerative agriculture'
    ),
    (
        'Laos and Cambodia: villages and temples by bike'
    );
INSERT INTO users (first_name, last_name, email)
VALUES ('Giulia', 'Neri', 'giulia.neri@orizon.test'),
    ('Marco', 'Ferri', 'marco.ferri@orizon.test'),
    ('Sara', 'Conti', 'sara.conti@orizon.test'),
    ('Luca', 'Moretti', 'luca.moretti@orizon.test');
-- sample orders
INSERT INTO orders (created_at)
VALUES ('2026-11-10 09:30:00'),
    ('2026-11-10 17:45:00'),
    ('2026-11-18 10:27:00'),
    ('2026-12-01 20:10:00');
INSERT INTO order_products (order_id, product_id)
VALUES (1, 1),
    (1, 2),
    (2, 3),
    (3, 1),
    (4, 4),
    (4, 5);
INSERT INTO order_users(order_id, user_id)
VALUES (1, 1),
    (1, 2),
    (2, 3),
    (3, 4),
    (4, 1);