import { useState } from 'react';

// Modulo per inserire e modificare videogiochi
function GameForm({
    platforms,
    editingGame,
    onCreate,
    onUpdate,
    onCancel,
    disabled
}) {

    // Controlliamo se siamo in modalita modifica
    const isEditing = editingGame !== null;

    // Inizializziamo i campi del modulo
    const [titolo, setTitolo] = useState(
        editingGame?.titolo || ''
    );

    const [piattaforma, setPiattaforma] = useState(
        editingGame
            ? String(editingGame.piattaforma_id)
            : ''
    );

    const [error, setError] = useState('');

    async function handleSubmit(event) {

        event.preventDefault();

        // Controlliamo il titolo
        if (titolo.trim() === '') {
            setError('Inserisci il titolo del videogioco');
            return;
        }

        // Convertiamo la piattaforma in numero
        const piattaformaId = Number(piattaforma);

        // Controlliamo che la piattaforma esista
        if (!platforms.some(p => p.id === piattaformaId)) {
            setError('Seleziona una piattaforma valida');
            return;
        }

        setError('');

        let successo;

        // Modifichiamo oppure inseriamo il videogioco
        if (isEditing) {

            successo = await onUpdate(
                editingGame.id,
                titolo.trim(),
                piattaformaId
            );

        } else {

            successo = await onCreate(
                titolo.trim(),
                piattaformaId
            );
        }

        // Svuotiamo il modulo dopo un inserimento riuscito
        if (successo && !isEditing) {
            setTitolo('');
            setPiattaforma('');
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate>

            {/* Titolo del modulo */}
            <h2>
                {isEditing
                    ? 'Modifica videogioco'
                    : 'Aggiungi videogioco'}
            </h2>

            {/* Campo del titolo */}
            <label htmlFor="titolo">
                Titolo
            </label>

            <input
                id="titolo"
                type="text"
                value={titolo}
                onChange={event =>
                    setTitolo(event.target.value)
                }
                placeholder="Inserisci il titolo"
                disabled={disabled}
            />

            {/* Menu delle piattaforme */}
            <label htmlFor="piattaforma">
                Piattaforma
            </label>

            <select
                id="piattaforma"
                value={piattaforma}
                onChange={event =>
                    setPiattaforma(event.target.value)
                }
                disabled={disabled}
            >

                <option value="">
                    Seleziona piattaforma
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

            {/* Pulsante di salvataggio */}
            <button type="submit" disabled={disabled}>
                {disabled
                    ? 'Attendi...'
                    : isEditing
                        ? 'Salva modifiche'
                        : 'Aggiungi'}
            </button>

            {/* Pulsante per annullare la modifica */}
            {isEditing && (
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={disabled}
                >
                    Annulla
                </button>
            )}

            {/* Messaggio di errore */}
            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

        </form>
    );
}

export default GameForm;