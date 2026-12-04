// Importiamo i moduli necessari
const fs = require('node:fs');
const path = require('node:path');
const db = require('./database');

// Leggiamo il file SQL
const sql = fs.readFileSync(
    path.join(__dirname, 'schema.sql'),
    'utf8'
);

// Eseguiamo i comandi SQL in una transazione
db.transaction(() => {
    db.exec(sql);
})();

// Chiudiamo la connessione
db.close();

console.log('Database creato correttamente');