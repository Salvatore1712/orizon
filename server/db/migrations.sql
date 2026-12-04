-- STUTTURA DATABASE ORIZON
-- si può rieseguire: prima cancella le tabelle nell'ordine inverso
DROP TABLE IF EXISTS ordini_utenti;
DROP TABLE IF EXISTS ordini_prodotti;
DROP TABLE IF EXISTS ordini;
DROP TABLE IF EXISTS utenti;
DROP TABLE IF EXISTS prodotti;
-- prodotti venduti (viaggi)
CREATE TABLE prodotti (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
);
-- utenti
CREATE TABLE utenti (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50),
    cognome VARCHAR(50),
    email VARCHAR(120) NOT NULL UNIQUE
);
-- ordini di vendita
CREATE TABLE ordini (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    creato_il DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- tabella ponte: prodotti in un ordine
CREATE TABLE ordini_prodotti (
    ordine_id INT UNSIGNED NOT NULL,
    prodotto_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (ordine_id, prodotto_id),
    FOREIGN KEY (ordine_id) REFERENCES ordini (id) ON DELETE CASCADE,
    FOREIGN KEY (prodotto_id) REFERENCES prodotti (id) ON DELETE RESTRICT
);
-- tabella ponte: utenti in un ordine
CREATE TABLE ordini_utenti (
    ordine_id INT UNSIGNED NOT NULL,
    utente_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (ordine_id, utente_id),
    FOREIGN KEY (ordine_id) REFERENCES ordini(id) ON DELETE CASCADE,
    FOREIGN KEY (utente_id) REFERENCES utenti(id) ON DELETE RESTRICT
);