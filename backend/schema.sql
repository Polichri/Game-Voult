-- Attiviamo il controllo delle chiavi esterne
PRAGMA foreign_keys = ON;

-- Creiamo la tabella delle piattaforme
CREATE TABLE IF NOT EXISTS piattaforme (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE
);

-- Creiamo la tabella dei videogiochi
CREATE TABLE IF NOT EXISTS giochi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    titolo TEXT NOT NULL
        CHECK (length(trim(titolo)) > 0),

    piattaforma_id INTEGER NOT NULL,

    stato TEXT NOT NULL DEFAULT 'da iniziare'
        CHECK (stato IN (
            'da iniziare',
            'in corso',
            'completato'
        )),

    FOREIGN KEY (piattaforma_id)
        REFERENCES piattaforme(id)
);

-- Inseriamo le piattaforme iniziali
INSERT INTO piattaforme (id, nome) VALUES
    (1, 'PC'),
    (2, 'PlayStation 5'),
    (3, 'Xbox');

-- Inseriamo i videogiochi iniziali
INSERT INTO giochi (id, titolo, piattaforma_id, stato) VALUES
    (1, 'Minecraft', 1, 'in corso'),
    (2, 'GTA IV', 2, 'completato'),
    (3, 'Forza Horizon 5', 3, 'da iniziare'),
    (4, 'Cyberpunk 2077', 1, 'da iniziare'),
    (5, 'Spider-Man 2', 2, 'in corso'),
    (6, 'Halo Infinite', 3, 'completato');