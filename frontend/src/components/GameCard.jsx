// Componente che rappresenta un videogioco
function GameCard({
    game,
    onChangeStatus,
    onEdit,
    onDelete,
    disabled
}) {

    // Associamo una classe CSS a ogni stato
    const statusClasses = {
        'da iniziare': 'status-pending',
        'in corso': 'status-playing',
        'completato': 'status-completed'
    };

    // Testo da visualizzare
    const statusLabels = {
        'da iniziare': 'Da iniziare',
        'in corso': 'In corso',
        'completato': 'Completato'
    };

    return (
        <li className="game-card">

            {/* Icona della piattaforma */}
            <div className="game-art" aria-hidden="true">
                {game.piattaforma === 'PC' ? '🖥️' : '🎮'}
            </div>

            {/* Titolo del videogioco */}
            <h2>{game.titolo}</h2>

            {/* Identificativo e piattaforma */}
            <div className="game-info">

                <span className="game-id">
                    ID: {game.id}
                </span>

                <span className="game-platform">
                    {game.piattaforma}
                </span>

            </div>

            {/* Stato con colore personalizzato */}
            <span
                className={
                    'game-status ' +
                    statusClasses[game.stato]
                }
            >
                {statusLabels[game.stato]}
            </span>

            {/* Controlli del videogioco */}
            <div className="game-controls">

                <label htmlFor={'stato-' + game.id}>
                    Cambia stato:
                </label>

                <select
                    id={'stato-' + game.id}
                    value={game.stato}
                    disabled={disabled}
                    onChange={event =>
                        onChangeStatus(
                            game.id,
                            event.target.value
                        )
                    }
                >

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

                {/* Pulsanti di modifica ed eliminazione */}
                <div className="card-actions">

                    <button
                        type="button"
                        className="edit-button"
                        disabled={disabled}
                        onClick={() => onEdit(game)}
                    >
                        Modifica
                    </button>

                    <button
                        type="button"
                        className="delete-button"
                        disabled={disabled}
                        onClick={() => onDelete(game)}
                    >
                        Elimina
                    </button>

                </div>

            </div>

        </li>
    );
}

export default GameCard;