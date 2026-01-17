'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';  // Importar el hook correcto

const TipoHabitacionPage = () => {
    const searchParams = useSearchParams();  // Usamos useSearchParams para obtener parámetros de la URL
    const hotelId = searchParams.get('hotelId');  // Obtenemos el parámetro 'hotelId'

    const [tiposHabitacion, setTiposHabitacion] = useState<any[]>([]);  // Tipos de habitación para este hotel
    const [newTipo, setNewTipo] = useState({ nombre: '', descripcion: '' });

    // Obtener tipos de habitación cuando el hotelId cambia
    useEffect(() => {
        if (hotelId) {
            fetch(`http://localhost:5000/api/tipohabitacion/${hotelId}`)
                .then((response) => response.json())
                .then((data) => setTiposHabitacion(data));  // Setea los tipos de habitación
        }
    }, [hotelId]);

    const handleCreateTipo = () => {
        fetch(`http://localhost:5000/api/tipohabitacion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...newTipo, hotelId }),
        })
            .then((response) => response.json())
            .then((data) => {
                setTiposHabitacion([...tiposHabitacion, data]);  // Añadir el nuevo tipo de habitación
                setNewTipo({ nombre: '', descripcion: '' });
            });
    };

    return (
        <div>
            <h1>Tipos de Habitación para el Hotel {hotelId}</h1>

            {/* Formulario para agregar tipo de habitación */}
            <input
                type="text"
                placeholder="Nombre"
                value={newTipo.nombre}
                onChange={(e) => setNewTipo({ ...newTipo, nombre: e.target.value })}
            />
            <input
                type="text"
                placeholder="Descripción"
                value={newTipo.descripcion}
                onChange={(e) => setNewTipo({ ...newTipo, descripcion: e.target.value })}
            />
            <button onClick={handleCreateTipo}>Crear Tipo de Habitación</button>

            {/* Mostrar lista de tipos de habitación */}
            <ul>
                {tiposHabitacion.map((tipo: any) => (
                    <li key={tipo.id}>
                        {tipo.nombre} - {tipo.descripcion}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TipoHabitacionPage;
