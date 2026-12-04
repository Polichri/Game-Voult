const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();

app.use(cors({
    origin: 'http://localhost:5174'
}));

app.use(express.json());

// Stati consentiti
const statiValidi = [
    'da iniziare',
    'in corso',
    'completato'
];

// JOIN tra giochi e piattaforme
const selectGiochi = `
    SELECT
        giochi.id,
        giochi.titolo,
        giochi.piattaforma_id,
        piattaforme.nome AS piattaforma,
        giochi.stato
    FROM giochi
    JOIN piattaforme
        ON giochi.piattaforma_id = piattaforme.id
`;

// Controlliamo che l'ID sia valido
function validId(value) {

    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return null;
    }

    return id;
}

// Controlliamo che la piattaforma esista
function piattaformaValida(id) {

    if (!Number.isSafeInteger(id) || id <= 0) {
        return false;
    }

    const piattaforma = db.prepare(`
        SELECT id FROM piattaforme WHERE id = ?
    `).get(id);

    return piattaforma !== undefined;
}

// Recuperiamo un singolo gioco
function leggiGioco(id) {

    return db.prepare(`
        ${selectGiochi}
        WHERE giochi.id = ?
    `).get(id);
}

// GET - Elenco videogiochi
app.get('/api/giochi', (req, res) => {

    const giochi = db.prepare(`
        ${selectGiochi}
        ORDER BY giochi.id
    `).all();

    res.status(200).json(giochi);
});

// GET - Elenco piattaforme
app.get('/api/piattaforme', (req, res) => {

    const piattaforme = db.prepare(`
        SELECT id, nome
        FROM piattaforme
        ORDER BY id
    `).all();

    res.status(200).json(piattaforme);
});

// POST - Inserimento con recupero degli ID liberi
app.post('/api/giochi', (req, res) => {

    const titolo = req.body?.titolo;
    const piattaforma_id = req.body?.piattaforma_id;

    if (typeof titolo !== 'string' || titolo.trim() === '') {
        return res.status(400).json({
            error: 'Inserisci un titolo valido'
        });
    }

    if (!piattaformaValida(piattaforma_id)) {
        return res.status(400).json({
            error: 'Piattaforma non valida'
        });
    }

    // NUOVA FUNZIONALITA:
    // Cerchiamo il primo ID libero e inseriamo il gioco
    // con un'unica operazione SQL.

    const risultato = db.prepare(`
        INSERT INTO giochi (id, titolo, piattaforma_id)

        SELECT MIN(candidato.id), ?, ?

        FROM (
            SELECT 1 AS id

            UNION ALL

            SELECT id + 1 AS id
            FROM giochi
            WHERE id >= 1
        ) AS candidato

        WHERE NOT EXISTS (
            SELECT 1
            FROM giochi
            WHERE giochi.id = candidato.id
        )
    `).run(titolo.trim(), piattaforma_id);

    res.status(201).json(
        leggiGioco(risultato.lastInsertRowid)
    );
});

// PUT - Modifica titolo e piattaforma
app.put('/api/giochi/:id', (req, res) => {

    const id = validId(req.params.id);
    const titolo = req.body?.titolo;
    const piattaforma_id = req.body?.piattaforma_id;

    if (id === null) {
        return res.status(400).json({
            error: 'ID non valido'
        });
    }

    if (typeof titolo !== 'string' || titolo.trim() === '') {
        return res.status(400).json({
            error: 'Inserisci un titolo valido'
        });
    }

    if (!piattaformaValida(piattaforma_id)) {
        return res.status(400).json({
            error: 'Piattaforma non valida'
        });
    }

    const risultato = db.prepare(`
        UPDATE giochi
        SET titolo = ?, piattaforma_id = ?
        WHERE id = ?
    `).run(titolo.trim(), piattaforma_id, id);

    if (risultato.changes === 0) {
        return res.status(404).json({
            error: 'Videogioco non trovato'
        });
    }

    res.status(200).json(leggiGioco(id));
});

// PATCH - Cambio di stato
app.patch('/api/giochi/:id/stato', (req, res) => {

    const id = validId(req.params.id);
    const stato = req.body?.stato;

    if (id === null) {
        return res.status(400).json({
            error: 'ID non valido'
        });
    }

    if (!statiValidi.includes(stato)) {
        return res.status(400).json({
            error: 'Stato non valido'
        });
    }

    const risultato = db.prepare(`
        UPDATE giochi
        SET stato = ?
        WHERE id = ?
    `).run(stato, id);

    if (risultato.changes === 0) {
        return res.status(404).json({
            error: 'Videogioco non trovato'
        });
    }

    res.status(200).json(leggiGioco(id));
});

// DELETE - Eliminazione videogioco
app.delete('/api/giochi/:id', (req, res) => {

    const id = validId(req.params.id);

    if (id === null) {
        return res.status(400).json({
            error: 'ID non valido'
        });
    }

    const risultato = db.prepare(`
        DELETE FROM giochi
        WHERE id = ?
    `).run(id);

    if (risultato.changes === 0) {
        return res.status(404).json({
            error: 'Videogioco non trovato'
        });
    }

    res.status(200).json({
        deletedId: id
    });
});

// Gestione degli errori
app.use((err, req, res, next) => {

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'JSON non valido'
        });
    }

    console.error(err);

    res.status(500).json({
        error: 'Errore interno del server'
    });
});

// Avvio del server
app.listen(3001, () => {
    console.log('Server attivo su http://localhost:3001');
});