'use client';

import { useState } from 'react';

const ReservaPage = ({ tipoHabitacionId }: { tipoHabitacionId: number }) => {
    const [cliente, setCliente] = useState('');
    const [fecha, setFecha] = useState('');

    const handleCreateReserva = () => {
        const reserva = { cliente, tipoHabitacionId, fecha };

        fetch('http://localhost:5000/api/reserva', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reserva),
        })
            .then((response) => response.json())
            .then((data) => {
                alert('Reserva realizada con éxito');
                setCliente('');
                setFecha('');
            });
    };

    return (
        <div>
            <h2>Realizar Reserva</h2>
            <input
                type="text"
                placeholder="Nombre del Cliente"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
            />
            <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
            />
            <button onClick={handleCreateReserva}>Realizar Reserva</button>
        </div>
    );
};

export default ReservaPage;
