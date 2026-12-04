-- ORIZON, dati di esempio
-- i viaggi sostenibili di orizon
INSERT INTO prodotti(nome)
VALUES (
        'Giappone rurale: Kumano Kodo e ospitalità nei minshuku'
    ),
    (
        'Vietnam: il Delta del Mokong con le comunità locali'
    ),
    ('Perù: Valle Sacra e cooperative tessili andine'),
    (
        'Costa Rica: foreste, tartarughe e agricoltura rigenerativa'
    ),
    (
        'Laos e Cambogia: villaggi e templi in bicicletta'
    );
INSERT INTO utenti (nome, cognome, email)
VALUES ('Giulia', 'Neri', 'giulia.neri@orizon.test'),
    ('Marco', 'Ferri', 'marco.ferri@orizon.test'),
    ('Sara', 'Conti', 'sara.conti@orizon.test'),
    ('Luca', 'Moretti', 'luca.moretti@orizon.test');
-- ordini esempio
INSERT INTO ordini (creato_il)
VALUES ('2026-11-10 09:30:00'),
    ('2026-11-10 17:45:00'),
    ('2026-11-18 10:27:00'),
    ('2026-12-01 20:10:00');
INSERT INTO ordini_prodotti (ordine_id, prodotto_id)
VALUES (1, 1),
    (1, 2),
    (2, 3),
    (3, 1),
    (4, 4),
    (4, 5);
INSERT INTO ordini_utenti(ordine_id, utente_id)
VALUES (1, 1),
    (1, 2),
    (2, 3),
    (3, 4),
    (4, 1);