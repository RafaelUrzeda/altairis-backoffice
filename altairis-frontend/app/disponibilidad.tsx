'use client';

import { useState } from 'react';

const DisponibilidadPage = ({ tipoHabitacionId }: { tipoHabitacionId: number }) => {
    const [fecha, setFecha] = useState('');
    const [disponible, setDisponible] = useState(true);

    const handleCreateDisponibilidad = () => {
        fetch('http://localhost:5000/api/disponibilidad', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tipoHabitacionId, fecha, disponible }),
        })
            .then((response) => response.json())
            .then((data) => {
                alert('Disponibilidad registrada');
                setFecha('');
                setDisponible(true);
            });
    };

    return (
        <div>
            <h2>Registrar Disponibilidad</h2>
            <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
            />
            <label>
                Disponible:
                <input
                    type="checkbox"
                    checked={disponible}
                    onChange={() => setDisponible(!disponible)}
                />
            </label>
            <button onClick={handleCreateDisponibilidad}>Registrar Disponibilidad</button>
        </div>
    );
};

export default DisponibilidadPage;
