'use client';

import { useState } from 'react';

const ReservaPage = () => {
    const [cliente, setCliente] = useState('');
    const [tipoHabitacionId, setTipoHabitacionId] = useState(0);
    const [fecha, setFecha] = useState('');

    const handleReserva = () => {
        const reserva = { cliente, tipoHabitacionId, fecha };

        fetch('http://localhost:5000/api/reserva', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reserva),
        })
        .then(response => response.json())
        .then(data => {
            alert('Reserva realizada con éxito');
        });
    };

    return (
        <div>
            <h1>Gestionar Reserva</h1>
            <input
                type="text"
                placeholder="Nombre del Cliente"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
            />
            <input
                type="number"
                placeholder="ID Tipo de Habitación"
                value={tipoHabitacionId}
                onChange={(e) => setTipoHabitacionId(Number(e.target.value))}
            />
            <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
            />
            <button onClick={handleReserva}>Realizar Reserva</button>
        </div>
    );
};

export default ReservaPage;
