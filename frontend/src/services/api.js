// Indirizzo del backend
const BASE_URL = 'http://localhost:3001/api';

// Funzione generale per le richieste HTTP
async function request(path, options = {}) {

    let response;

    // Gestiamo gli errori di connessione
    try {
        response = await fetch(BASE_URL + path, options);
    } catch (err) {
        throw new Error(
            'Impossibile collegarsi al server. Riprova.'
        );
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Errore nella richiesta');
    }

    return data;
}

// Recuperiamo tutti i videogiochi
export function listGames() {
    return request('/giochi');
}

// Recuperiamo tutte le piattaforme
export function listPlatforms() {
    return request('/piattaforme');
}

// Inseriamo un nuovo videogioco
export function createGame(titolo, piattaforma_id) {

    return request('/giochi', {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            titolo,
            piattaforma_id
        })
    });
}

// Modifichiamo lo stato di un videogioco
export function updateGameStatus(id, stato) {

    return request('/giochi/' + id + '/stato', {

        method: 'PATCH',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            stato
        })
    });
}

// Modifichiamo titolo e piattaforma
export function updateGame(id, titolo, piattaforma_id) {

    return request('/giochi/' + id, {

        method: 'PUT',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            titolo,
            piattaforma_id
        })
    });
}

// Eliminiamo un videogioco
export function deleteGame(id) {

    return request('/giochi/' + id, {

        method: 'DELETE'

    });
}