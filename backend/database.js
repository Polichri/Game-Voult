// Importiamo SQLite
const Database = require('better-sqlite3');

// Importiamo il modulo path
const path = require('node:path');

// Creiamo la connessione al database
const db = new Database(
    path.join(__dirname, 'videogiochi.db')
);

// Attiviamo il controllo delle chiavi esterne
db.pragma('foreign_keys = ON');

// Esportiamo la connessione
module.exports = db;