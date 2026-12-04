import { useState, useEffect } from 'react';

// Importiamo i componenti
import GameCard from '../components/GameCard.jsx';
import GameForm from '../components/GameForm.jsx';

// Importiamo le API
import {
    listGames,
    listPlatforms,
    createGame,
    updateGameStatus,
    updateGame,
    deleteGame
} from '../services/api.js';

function GamesPage() {

    // Stati dell'applicazione
    const [games, setGames] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [loadError, setLoadError] = useState('');

    // Stati dei filtri
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sort, setSort] = useState('id');

    // Videogioco selezionato per la modifica
    const [editingGame, setEditingGame] = useState(null);

    // Carichiamo i dati iniziali
    useEffect(() => {

        let ignore = false;

        async function load() {

            try {

                const [gamesData, platformsData] =
                    await Promise.all([
                        listGames(),
                        listPlatforms()
                    ]);

                if (!ignore) {
                    setGames(gamesData);
                    setPlatforms(platformsData);
                }

            } catch (err) {

                if (!ignore) {
                    setLoadError(
                        'Errore nel caricamento: ' + err.message
                    );
                }

            } finally {

                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => {
            ignore = true;
        };

    }, []);

    // Funzione generale per le operazioni di scrittura
    async function runAction(action) {

        setSaving(true);
        setError('');

        try {

            await action();

            return true;

        } catch (err) {

            setError(err.message);

            return false;

        } finally {

            setSaving(false);
        }
    }

    // Inseriamo un nuovo videogioco
    function handleCreate(titolo, piattaforma_id) {

        return runAction(async () => {

            const nuovoGioco = await createGame(
                titolo,
                piattaforma_id
            );

            setGames(previous => [
                ...previous,
                nuovoGioco
            ]);
        });
    }

    // Modifichiamo lo stato
    function handleChangeStatus(id, stato) {

        return runAction(async () => {

            const giocoAggiornato =
                await updateGameStatus(id, stato);

            setGames(previous =>
                previous.map(game =>
                    game.id === id
                        ? giocoAggiornato
                        : game
                )
            );
        });
    }

    // Apriamo il modulo in modalita modifica
    function handleEdit(game) {

        setError('');
        setEditingGame(game);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // Annulliamo la modifica
    function handleCancel() {

        setEditingGame(null);
        setError('');
    }

    // Salviamo le modifiche
    function handleUpdate(id, titolo, piattaforma_id) {

        return runAction(async () => {

            const giocoAggiornato = await updateGame(
                id,
                titolo,
                piattaforma_id
            );

            setGames(previous =>
                previous.map(game =>
                    game.id === id
                        ? giocoAggiornato
                        : game
                )
            );

            setEditingGame(null);
        });
    }

    // Eliminiamo un videogioco
    function handleDelete(game) {

        const conferma = window.confirm(
            'Vuoi eliminare "' + game.titolo + '"?'
        );

        if (!conferma) {
            return;
        }

        return runAction(async () => {

            await deleteGame(game.id);

            setGames(previous =>
                previous.filter(
                    elemento => elemento.id !== game.id
                )
            );

            if (editingGame?.id === game.id) {
                setEditingGame(null);
            }
        });
    }

    // =========================
    // STATISTICHE
    // =========================

    const total = games.length;

    const completed = games.filter(
        game => game.stato === 'completato'
    ).length;

    const playing = games.filter(
        game => game.stato === 'in corso'
    ).length;

    const pending = games.filter(
        game => game.stato === 'da iniziare'
    ).length;

    // Calcoliamo la percentuale di completamento
    const percentage = total === 0
        ? 0
        : Math.round(completed / total * 100);

    // =========================
    // RICERCA E FILTRI
    // =========================

    const visibleGames = games.filter(game => {

        // Controlliamo la piattaforma
        const platformMatch =
            filter === 'all' ||
            game.piattaforma_id === Number(filter);

        // Controlliamo lo stato
        const statusMatch =
            statusFilter === 'all' ||
            game.stato === statusFilter;

        // Controlliamo il titolo
        const searchMatch = game.titolo
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        // Devono essere rispettate tutte le condizioni
        return platformMatch &&
               statusMatch &&
               searchMatch;
    });

    // =========================
    // ORDINAMENTO
    // =========================

    visibleGames.sort((a, b) => {

        // Ordine alfabetico crescente
        if (sort === 'az') {
            return a.titolo.localeCompare(b.titolo, 'it');
        }

        // Ordine alfabetico decrescente
        if (sort === 'za') {
            return b.titolo.localeCompare(a.titolo, 'it');
        }

        // Ultimi giochi inseriti
        if (sort === 'recent') {
            return b.id - a.id;
        }

        // Ordinamento per ID crescente
        return a.id - b.id;
    });

    // Ripristiniamo tutti i filtri
    function resetFilters() {

        setSearch('');
        setFilter('all');
        setStatusFilter('all');
        setSort('id');
    }

    return (
        <main>

            {/* Intestazione */}
            <header>
                <h1>Game Vault</h1>
                <p>Il mio catalogo di videogiochi</p>
            </header>

            {/* Messaggio di caricamento */}
            {loading && <p>Caricamento...</p>}

            {/* Errore durante il caricamento */}
            {loadError && (
                <p className="error" role="alert">
                    {loadError}
                </p>
            )}

            {!loading && !loadError && (
                <>

                    {/* Statistiche generali */}
                    <section
                        className="stats-grid"
                        aria-label="Statistiche del catalogo"
                    >

                        <div className="stat-card stat-total">
                            <span>Videogiochi totali</span>
                            <strong>{total}</strong>
                        </div>

                        <div className="stat-card stat-completed">
                            <span>Completati</span>
                            <strong>{completed}</strong>
                        </div>

                        <div className="stat-card stat-playing">
                            <span>In corso</span>
                            <strong>{playing}</strong>
                        </div>

                        <div className="stat-card stat-pending">
                            <span>Da iniziare</span>
                            <strong>{pending}</strong>
                        </div>

                    </section>

                    {/* Percentuale di completamento */}
                    <section className="progress-panel">

                        <div className="progress-heading">
                            <h2>Completamento collezione</h2>
                            <strong>{percentage}%</strong>
                        </div>

                        <progress
                            className="progress-track"
                            value={percentage}
                            max="100"
                            aria-label="Percentuale di completamento"
                        />

                        <p>
                            {completed} videogiochi completati
                            su {total}
                        </p>

                    </section>

                    {/* Modulo di inserimento e modifica */}
                    <GameForm
                        key={
                            editingGame
                                ? 'edit-' + editingGame.id
                                : 'new'
                        }
                        platforms={platforms}
                        editingGame={editingGame}
                        onCreate={handleCreate}
                        onUpdate={handleUpdate}
                        onCancel={handleCancel}
                        disabled={saving}
                    />

                    {/* Errori delle operazioni */}
                    {error && (
                        <p className="error" role="alert">
                            {error}
                        </p>
                    )}

                    {/* Ricerca e filtri */}
                    <section className="filters-panel">

                        <h2>Ricerca e filtri</h2>

                        <div className="filters-grid">

                            {/* Ricerca per titolo */}
                            <div className="filter-field">
                                <label htmlFor="search">
                                    Cerca videogioco
                                </label>

                                <input
                                    id="search"
                                    type="search"
                                    placeholder="Cerca per titolo..."
                                    value={search}
                                    onChange={event =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </div>

                            {/* Filtro per piattaforma */}
                            <div className="filter-field">
                                <label htmlFor="filter">
                                    Piattaforma
                                </label>

                                <select
                                    id="filter"
                                    value={filter}
                                    onChange={event =>
                                        setFilter(event.target.value)
                                    }
                                >

                                    <option value="all">
                                        Tutte le piattaforme
                                    </option>

                                    {platforms.map(platform => (
                                        <option
                                            key={platform.id}
                                            value={platform.id}
                                        >
                                            {platform.nome}
                                        </option>
                                    ))}

                                </select>
                            </div>

                            {/* Filtro per stato */}
                            <div className="filter-field">
                                <label htmlFor="statusFilter">
                                    Stato
                                </label>

                                <select
                                    id="statusFilter"
                                    value={statusFilter}
                                    onChange={event =>
                                        setStatusFilter(event.target.value)
                                    }
                                >

                                    <option value="all">
                                        Tutti gli stati
                                    </option>

                                    <option value="da iniziare">
                                        Da iniziare
                                    </option>

                                    <option value="in corso">
                                        In corso
                                    </option>

                                    <option value="completato">
                                        Completato
                                    </option>

                                </select>
                            </div>

                            {/* Ordinamento */}
                            <div className="filter-field">
                                <label htmlFor="sort">
                                    Ordina per
                                </label>

                                <select
                                    id="sort"
                                    value={sort}
                                    onChange={event =>
                                        setSort(event.target.value)
                                    }
                                >

                                    <option value="id">
                                        ID crescente
                                    </option>

                                    <option value="az">
                                        Titolo A-Z
                                    </option>

                                    <option value="za">
                                        Titolo Z-A
                                    </option>

                                    <option value="recent">
                                        Ultimi inseriti
                                    </option>

                                </select>
                            </div>

                        </div>

                        {/* Ripristino dei filtri */}
                        <button
                            type="button"
                            className="reset-button"
                            onClick={resetFilters}
                        >
                            Ripristina filtri
                        </button>

                    </section>

                    {/* Catalogo dei videogiochi */}
                    <section className="catalog-section">

                        <div className="catalog-heading">

                            <div>
                                <h2>La mia collezione</h2>
                                <p>
                                    Piattaforme: {platforms.length}
                                </p>
                            </div>

                            <span aria-live="polite">
                                {visibleGames.length} risultati
                            </span>

                        </div>

                        {visibleGames.length === 0 ? (

                            <p className="empty-message">
                                Nessun videogioco trovato
                            </p>

                        ) : (

                            <ul className="games-grid">

                                {visibleGames.map(game => (
                                    <GameCard
                                        key={game.id}
                                        game={game}
                                        onChangeStatus={
                                            handleChangeStatus
                                        }
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        disabled={saving}
                                    />
                                ))}

                            </ul>

                        )}

                    </section>

                </>
            )}

            {/* Piè di pagina */}
            <footer className="app-footer">
                Game Vault | React, Express e SQLite
            </footer>

        </main>
    );
}

export default GamesPage;