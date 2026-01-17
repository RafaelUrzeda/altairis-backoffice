'use client';

import { useState, useEffect } from 'react';

// Define el tipo del hotel
interface Hotel {
    id: number;
    nombre: string;
    direccion: string;
    ciudad: string;
    pais: string;
    descripcion: string;
}

const Home = () => {
    const [hoteles, setHoteles] = useState<Hotel[]>([]);  // Tipamos el estado como un array de objetos Hotel
    const [searchTerm, setSearchTerm] = useState('');
    const [newHotel, setNewHotel] = useState({
        nombre: '',
        direccion: '',
        ciudad: '',
        pais: '',
        descripcion: '',
    });

    // Obtener todos los hoteles al cargar la página
    useEffect(() => {
        fetch('http://localhost:5000/api/hotel')
            .then((response) => response.json())
            .then((data: Hotel[]) => setHoteles(data));  // Especificamos que 'data' es un array de hoteles
    }, []);

    // Función para crear un nuevo hotel
    const handleCreateHotel = () => {
        fetch('http://localhost:5000/api/hotel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newHotel),
        })
            .then((response) => response.json())
            .then((data) => {
                setHoteles([...hoteles, data]);  // Agrega el nuevo hotel al estado
                setNewHotel({ nombre: '', direccion: '', ciudad: '', pais: '', descripcion: '' });
            });
    };

    // Función para realizar la búsqueda de hoteles
    const handleSearch = () => {
        fetch(`http://localhost:5000/api/hotel/search?nombre=${searchTerm}`)
            .then((response) => response.json())
            .then((data) => setHoteles(data));  // Actualiza los hoteles con los resultados de la búsqueda
    };

    return (
        <div>
            <h1>Lista de Hoteles</h1>

            {/* Formulario para agregar un nuevo hotel */}
            <div>
                <h2>Agregar Nuevo Hotel</h2>
                <input
                    type="text"
                    placeholder="Nombre"
                    value={newHotel.nombre}
                    onChange={(e) => setNewHotel({ ...newHotel, nombre: e.target.value })}
                />
                <input
                    type="text"
                    placeholder="Dirección"
                    value={newHotel.direccion}
                    onChange={(e) => setNewHotel({ ...newHotel, direccion: e.target.value })}
                />
                <input
                    type="text"
                    placeholder="Ciudad"
                    value={newHotel.ciudad}
                    onChange={(e) => setNewHotel({ ...newHotel, ciudad: e.target.value })}
                />
                <input
                    type="text"
                    placeholder="País"
                    value={newHotel.pais}
                    onChange={(e) => setNewHotel({ ...newHotel, pais: e.target.value })}
                />
                <input
                    type="text"
                    placeholder="Descripción"
                    value={newHotel.descripcion}
                    onChange={(e) => setNewHotel({ ...newHotel, descripcion: e.target.value })}
                />
                <button onClick={handleCreateHotel}>Crear Hotel</button>
            </div>

            {/* Barra de búsqueda */}
            <div>
                <input
                    type="text"
                    placeholder="Buscar por nombre"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)} // Actualiza el término de búsqueda
                />
                <button onClick={handleSearch}>Buscar</button>
            </div>

            {/* Mostrar lista de hoteles */}
            <ul>
                {hoteles.map((hotel: any) => (
                    <li key={hotel.id}>
                        {hotel.nombre} - {hotel.ciudad}, {hotel.pais}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Home;
