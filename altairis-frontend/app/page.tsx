'use client';

import '../styles/globals.css';
import { useEffect, useMemo, useState } from 'react';

// Tipos
interface Hotel {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  pais: string;
  descripcion: string;
}

interface TipoHabitacion {
  id: number;
  nombre: string;
  descripcion: string;
  hotelId: number;
}

interface Disponibilidad {
  id: number;
  tipoHabitacionId: number;
  fecha: string; // ISO o yyyy-mm-dd
  disponible: boolean;
}

interface Reserva {
  id: number;
  tipoHabitacionId: number;
  cliente: string;
  fechaReserva: string;
  fechaIngreso: string;
  fechaSalida: string;
  hotelId: number;
}

type HotelesResponse = {
  items: Hotel[];
  total: number;
  page: number;
  pageSize: number;
};

async function fetchJsonOrText(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : await res.text();
  return { res, payload };
}

function toYMD(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const Home = () => {
  // Hoteles (paginados)
  const [hoteles, setHoteles] = useState<Hotel[]>([]);
  const [hotelesTotal, setHotelesTotal] = useState(0);
  const [hotelesPage, setHotelesPage] = useState(1);
  const [hotelesPageSize] = useState(10);

  const [tiposHabitacion, setTiposHabitacion] = useState<TipoHabitacion[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);

  // Disponibilidad (inventario)
  const [inventarioRows, setInventarioRows] = useState<Disponibilidad[]>([]);
  const [invFrom, setInvFrom] = useState(toYMD(new Date()));
  const [invTo, setInvTo] = useState(toYMD(new Date(new Date().getTime() + 6 * 86400000)));

  // UI states
  const [searchTerm, setSearchTerm] = useState('');

  const [newHotel, setNewHotel] = useState({
    nombre: '',
    direccion: '',
    ciudad: '',
    pais: '',
    descripcion: '',
  });

  const [newTipo, setNewTipo] = useState({
    nombre: '',
    descripcion: '',
    hotelId: 0,
  });

  const [newReserva, setNewReserva] = useState({
    tipoHabitacionId: 0,
    cliente: '',
    fechaReserva: new Date().toISOString(),
    fechaIngreso: '',
    fechaSalida: '',
    hotelId: 0,
  });

  // Inventario filtros
  const [invHotelId, setInvHotelId] = useState(0);
  const [invTipoHabitacionId, setInvTipoHabitacionId] = useState(0);

  const hotelesValidos = useMemo(
    () => (Array.isArray(hoteles) ? hoteles.filter((h) => typeof h.id === 'number' && h.id > 0) : []),
    [hoteles]
  );

  const tiposDeHotelSeleccionadoReserva = useMemo(() => {
    if (newReserva.hotelId <= 0) return tiposHabitacion; // mostramos todos si quieres
    return tiposHabitacion.filter((t) => t.hotelId === newReserva.hotelId);
  }, [tiposHabitacion, newReserva.hotelId]);

  const tiposDeHotelInventario = useMemo(() => {
    if (invHotelId <= 0) return [];
    return tiposHabitacion.filter((t) => t.hotelId === invHotelId);
  }, [tiposHabitacion, invHotelId]);

  const hotelNameById = useMemo(() => {
    const map = new Map<number, string>();
    hotelesValidos.forEach((h) => map.set(h.id, h.nombre));
    return map;
  }, [hotelesValidos]);

  const tipoNameById = useMemo(() => {
    const map = new Map<number, string>();
    tiposHabitacion.forEach((t) => map.set(t.id, t.nombre));
    return map;
  }, [tiposHabitacion]);

  // ====== LOADERS ======
  const loadHoteles = async (page: number, term: string) => {
    const url = `http://localhost:5000/api/hotel?nombre=${encodeURIComponent(term)}&page=${page}&pageSize=${hotelesPageSize}`;
    const { res, payload } = await fetchJsonOrText(url);

    if (!res.ok) {
      console.error('Error al cargar hoteles:', payload);
      alert(typeof payload === 'string' ? payload : JSON.stringify(payload));
      return;
    }

    // El back devuelve { items, total, page, pageSize }
    const data = payload as HotelesResponse;
    setHoteles(Array.isArray(data.items) ? data.items : []);
    setHotelesTotal(typeof data.total === 'number' ? data.total : 0);
    setHotelesPage(typeof data.page === 'number' ? data.page : page);
  };

  const loadTipos = async () => {
    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/tipohabitacion');
    if (!res.ok) {
      console.error('Error tipos:', payload);
      return;
    }
    setTiposHabitacion(Array.isArray(payload) ? (payload as TipoHabitacion[]) : []);
  };

  const loadReservas = async () => {
    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/reserva');
    if (!res.ok) {
      console.error('Error reservas:', payload);
      return;
    }
    setReservas(Array.isArray(payload) ? (payload as Reserva[]) : []);
  };

  useEffect(() => {
    loadHoteles(1, '');
    loadTipos();
    loadReservas();
  }, []);

  // ====== ACTIONS ======
  const handleCreateHotel = async () => {
    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/hotel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newHotel),
    });

    if (!res.ok) {
      alert(typeof payload === 'string' ? payload : JSON.stringify(payload));
      return;
    }

    setNewHotel({ nombre: '', direccion: '', ciudad: '', pais: '', descripcion: '' });
    // recargar pagina 1 manteniendo búsqueda
    loadHoteles(1, searchTerm.trim());
  };

  const handleSearch = async () => {
    loadHoteles(1, searchTerm.trim());
  };

  const handlePrevPage = () => {
    if (hotelesPage <= 1) return;
    loadHoteles(hotelesPage - 1, searchTerm.trim());
  };

  const handleNextPage = () => {
    const maxPage = Math.max(1, Math.ceil(hotelesTotal / hotelesPageSize));
    if (hotelesPage >= maxPage) return;
    loadHoteles(hotelesPage + 1, searchTerm.trim());
  };

  const handleCreateTipoHabitacion = async () => {
    if (newTipo.hotelId <= 0) return alert('Selecciona un hotel para el tipo de habitación.');
    if (!newTipo.nombre.trim()) return alert('Indica el nombre del tipo de habitación.');

    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/tipohabitacion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTipo),
    });

    if (!res.ok) {
      alert(typeof payload === 'string' ? payload : JSON.stringify(payload));
      return;
    }

    setNewTipo({ nombre: '', descripcion: '', hotelId: newTipo.hotelId });
    loadTipos();
  };

  const handleCreateReserva = async () => {
    if (!newReserva.cliente.trim()) return alert('Debe indicar el cliente.');
    if (newReserva.hotelId === 0) return alert('Debe seleccionar un hotel.');
    if (newReserva.tipoHabitacionId === 0) return alert('Debe seleccionar un tipo de habitación.');
    if (!newReserva.fechaIngreso) return alert('Debe seleccionar fecha de ingreso.');
    if (!newReserva.fechaSalida) return alert('Debe seleccionar fecha de salida.');

    if (new Date(newReserva.fechaSalida) < new Date(newReserva.fechaIngreso)) {
      return alert('La fecha de salida no puede ser anterior a la fecha de ingreso.');
    }

    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/reserva', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReserva),
    });

    if (!res.ok) {
      // Puede ser {message:"..."} o texto
      if (typeof payload === 'string') return alert(payload);
      return alert(payload?.message ? payload.message : JSON.stringify(payload));
    }

    setNewReserva({
      tipoHabitacionId: 0,
      cliente: '',
      fechaReserva: new Date().toISOString(),
      fechaIngreso: '',
      fechaSalida: '',
      hotelId: 0,
    });

    loadReservas();
  };

  // ====== INVENTARIO ======
  const handleLoadInventario = async () => {
    if (invTipoHabitacionId <= 0) return alert('Selecciona un tipo de habitación para consultar inventario.');
    if (!invFrom || !invTo) return alert('Selecciona rango de fechas.');
    if (new Date(invTo) < new Date(invFrom)) return alert('El rango es inválido.');

    const url = `http://localhost:5000/api/disponibilidad?tipoHabitacionId=${invTipoHabitacionId}&from=${encodeURIComponent(invFrom)}&to=${encodeURIComponent(invTo)}`;
    const { res, payload } = await fetchJsonOrText(url);

    if (!res.ok) {
      alert(typeof payload === 'string' ? payload : (payload?.message ?? JSON.stringify(payload)));
      return;
    }

    setInventarioRows(Array.isArray(payload) ? (payload as Disponibilidad[]) : []);
  };

  const handleSetInventarioRango = async (disponible: boolean) => {
    if (invTipoHabitacionId <= 0) return alert('Selecciona un tipo de habitación.');
    if (!invFrom || !invTo) return alert('Selecciona rango de fechas.');
    if (new Date(invTo) < new Date(invFrom)) return alert('El rango es inválido.');

    const body = {
      tipoHabitacionId: invTipoHabitacionId,
      fechaInicio: invFrom,
      fechaFin: invTo,
      disponible,
    };

    const { res, payload } = await fetchJsonOrText('http://localhost:5000/api/disponibilidad/rango', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      alert(typeof payload === 'string' ? payload : (payload?.message ?? JSON.stringify(payload)));
      return;
    }

    // recarga la tabla
    handleLoadInventario();
  };

  const handleToggleDia = async (fechaYmd: string) => {
    if (invTipoHabitacionId <= 0) return;

    const url = `http://localhost:5000/api/disponibilidad/toggle?tipoHabitacionId=${invTipoHabitacionId}&fecha=${encodeURIComponent(fechaYmd)}`;
    const { res, payload } = await fetchJsonOrText(url, { method: 'PUT' });

    if (!res.ok) {
      alert(typeof payload === 'string' ? payload : (payload?.message ?? JSON.stringify(payload)));
      return;
    }

    // actualiza local: si existía ese día, flip; si no, añade
    setInventarioRows((prev) => {
      const day = fechaYmd;
      const idx = prev.findIndex((x) => (x.fecha || '').slice(0, 10) === day);
      if (idx === -1) return [...prev, payload as Disponibilidad].sort((a, b) => a.fecha.localeCompare(b.fecha));
      const copy = [...prev];
      copy[idx] = payload as Disponibilidad;
      return copy;
    });
  };

  // Para pintar tabla aunque no haya registros (relleno del rango)
  const inventarioTabla = useMemo(() => {
    if (!invFrom || !invTo) return [];
    const start = new Date(invFrom);
    const end = new Date(invTo);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return [];

    const map = new Map<string, boolean>();
    inventarioRows.forEach((r) => {
      const ymd = (r.fecha || '').slice(0, 10);
      map.set(ymd, !!r.disponible);
    });

    const rows: { fecha: string; disponible: boolean; existe: boolean }[] = [];
    for (let d = new Date(start); d <= end; d = new Date(d.getTime() + 86400000)) {
      const ymd = toYMD(d);
      rows.push({ fecha: ymd, disponible: map.get(ymd) ?? false, existe: map.has(ymd) });
    }
    return rows;
  }, [inventarioRows, invFrom, invTo]);

  return (
    <div className="container">
      <h1>Backoffice Hoteles</h1>

      {/* ============ HOTELES ============ */}
      <div className="form-section">
        <h2>Agregar Nuevo Hotel</h2>
        <input type="text" placeholder="Nombre" value={newHotel.nombre} onChange={(e) => setNewHotel({ ...newHotel, nombre: e.target.value })} />
        <input type="text" placeholder="Dirección" value={newHotel.direccion} onChange={(e) => setNewHotel({ ...newHotel, direccion: e.target.value })} />
        <input type="text" placeholder="Ciudad" value={newHotel.ciudad} onChange={(e) => setNewHotel({ ...newHotel, ciudad: e.target.value })} />
        <input type="text" placeholder="País" value={newHotel.pais} onChange={(e) => setNewHotel({ ...newHotel, pais: e.target.value })} />
        <input type="text" placeholder="Descripción" value={newHotel.descripcion} onChange={(e) => setNewHotel({ ...newHotel, descripcion: e.target.value })} />
        <button className="button" onClick={handleCreateHotel}>Crear Hotel</button>
      </div>

      <div className="search-section">
        <input type="text" placeholder='Buscar (ej: "hotel")' value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <button className="button" onClick={handleSearch}>Buscar</button>
        <div style={{ marginTop: 8 }}>
          <button className="button" onClick={handlePrevPage} disabled={hotelesPage <= 1}>Anterior</button>
          <button
            className="button"
            onClick={handleNextPage}
            disabled={hotelesPage >= Math.max(1, Math.ceil(hotelesTotal / hotelesPageSize))}
            style={{ marginLeft: 8 }}
          >
            Siguiente
          </button>
          <span style={{ marginLeft: 12 }}>
            Página {hotelesPage} / {Math.max(1, Math.ceil(hotelesTotal / hotelesPageSize))} — Total: {hotelesTotal}
          </span>
        </div>
      </div>

      <div className="hotel-list">
        <h2>Hoteles</h2>
        <ul>
          {hotelesValidos.length === 0 ? (
            <p>No hay hoteles disponibles.</p>
          ) : (
            hotelesValidos.map((hotel, idx) => (
              <li
                key={`hotel-li-${hotel.id}-${idx}`}
                onClick={() => setNewReserva((prev) => ({ ...prev, hotelId: hotel.id, tipoHabitacionId: 0 }))}
                style={{ cursor: 'pointer' }}
                title="Click para seleccionar este hotel en la reserva"
              >
                {hotel.nombre} — {hotel.ciudad}, {hotel.pais}
              </li>
            ))
          )}
        </ul>
      </div>

      {/* ============ TIPOS HABITACIÓN ============ */}
      <div className="form-section">
        <h2>Crear Tipo de Habitación</h2>

        <select
          value={newTipo.hotelId}
          onChange={(e) => setNewTipo((prev) => ({ ...prev, hotelId: Number(e.target.value) }))}
        >
          <option value={0} key="ph-tipo-hotel">Seleccionar Hotel</option>
          {hotelesValidos.map((h, idx) => (
            <option key={`tipo-hotel-${h.id}-${idx}`} value={h.id}>{h.nombre}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Nombre del tipo (ej: Doble)"
          value={newTipo.nombre}
          onChange={(e) => setNewTipo((prev) => ({ ...prev, nombre: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Descripción"
          value={newTipo.descripcion}
          onChange={(e) => setNewTipo((prev) => ({ ...prev, descripcion: e.target.value }))}
        />

        <button className="button" onClick={handleCreateTipoHabitacion}>Crear Tipo</button>

        <div style={{ marginTop: 12 }}>
          <h3>Tipos disponibles</h3>
          <ul>
            {tiposHabitacion.map((t) => (
              <li key={`tipo-${t.id}`}>{t.nombre} (HotelId: {t.hotelId})</li>
            ))}
          </ul>
        </div>
      </div>

      {/* ============ INVENTARIO / DISPONIBILIDAD ============ */}
      <div className="form-section">
        <h2>Inventario / Disponibilidad</h2>

        <select
          value={invHotelId}
          onChange={(e) => {
            const id = Number(e.target.value);
            setInvHotelId(id);
            setInvTipoHabitacionId(0);
            setInventarioRows([]);
          }}
        >
          <option value={0} key="inv-hotel-ph">Seleccionar Hotel</option>
          {hotelesValidos.map((h, idx) => (
            <option key={`inv-hotel-${h.id}-${idx}`} value={h.id}>{h.nombre}</option>
          ))}
        </select>

        <select
          value={invTipoHabitacionId}
          onChange={(e) => {
            setInvTipoHabitacionId(Number(e.target.value));
            setInventarioRows([]);
          }}
          disabled={invHotelId <= 0}
        >
          <option value={0} key="inv-tipo-ph">Seleccionar Tipo</option>
          {tiposDeHotelInventario.map((t, idx) => (
            <option key={`inv-tipo-${t.id}-${idx}`} value={t.id}>{t.nombre}</option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
          <div>
            <label>Desde</label><br />
            <input type="date" value={invFrom} onChange={(e) => setInvFrom(e.target.value)} />
          </div>
          <div>
            <label>Hasta</label><br />
            <input type="date" value={invTo} onChange={(e) => setInvTo(e.target.value)} />
          </div>
        </div>

        <div style={{ marginTop: 10 }}>
          <button className="button" onClick={handleLoadInventario}>Cargar inventario</button>
          <button className="button" onClick={() => handleSetInventarioRango(true)} style={{ marginLeft: 8 }}>
            Marcar rango DISPONIBLE
          </button>
          <button className="button" onClick={() => handleSetInventarioRango(false)} style={{ marginLeft: 8 }}>
            Marcar rango NO disponible
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          {inventarioTabla.length === 0 ? (
            <p>Selecciona hotel + tipo + rango y pulsa “Cargar inventario”.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Fecha</th>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Disponible</th>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {inventarioTabla.map((row) => (
                  <tr key={`inv-row-${row.fecha}`}>
                    <td style={{ borderBottom: '1px solid #eee', padding: 8 }}>{row.fecha}</td>
                    <td style={{ borderBottom: '1px solid #eee', padding: 8 }}>
                      {row.disponible ? 'Sí' : 'No'}
                    </td>
                    <td style={{ borderBottom: '1px solid #eee', padding: 8 }}>
                      <button className="button" onClick={() => handleToggleDia(row.fecha)}>
                        Toggle día
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ============ RESERVAS ============ */}
      <div className="form-section">
        <h2>Realizar Reserva</h2>

        <input
          type="text"
          placeholder="Cliente"
          value={newReserva.cliente}
          onChange={(e) => setNewReserva((prev) => ({ ...prev, cliente: e.target.value }))}
        />

        <input
          type="date"
          placeholder="Fecha de Ingreso"
          value={newReserva.fechaIngreso}
          onChange={(e) => setNewReserva((prev) => ({ ...prev, fechaIngreso: e.target.value }))}
        />

        <input
          type="date"
          placeholder="Fecha de Salida"
          value={newReserva.fechaSalida}
          onChange={(e) => setNewReserva((prev) => ({ ...prev, fechaSalida: e.target.value }))}
        />

        <select
          value={newReserva.hotelId}
          onChange={(e) => {
            const hotelId = Number(e.target.value);
            setNewReserva((prev) => ({ ...prev, hotelId, tipoHabitacionId: 0 }));
          }}
        >
          <option value={0} key="ph-hotel">Seleccionar Hotel</option>
          {hotelesValidos.map((h, idx) => (
            <option key={`res-hotel-${h.id}-${idx}`} value={h.id}>{h.nombre}</option>
          ))}
        </select>

        <select
          value={newReserva.tipoHabitacionId}
          onChange={(e) => setNewReserva((prev) => ({ ...prev, tipoHabitacionId: Number(e.target.value) }))}
        >
          <option value={0} key="ph-tipo">Seleccionar Tipo de Habitación</option>
          {tiposDeHotelSeleccionadoReserva.map((t, idx) => (
            <option key={`res-tipo-${t.id}-${idx}`} value={t.id}>{t.nombre}</option>
          ))}
        </select>

        <p style={{ marginTop: 8 }}>
          hotelId: <b>{newReserva.hotelId}</b> | tipoHabitacionId: <b>{newReserva.tipoHabitacionId}</b>
        </p>

        <button className="button" onClick={handleCreateReserva}>Crear Reserva</button>
      </div>

      <div className="reserva-list">
        <h2>Reservas Realizadas</h2>
        <ul>
          {reservas.length === 0 ? (
            <p>No hay reservas registradas.</p>
          ) : (
            reservas.map((r) => (
              <li key={`res-${r.id}`}>
                Cliente: {r.cliente} — Hotel: {hotelNameById.get(r.hotelId) ?? r.hotelId} — Tipo:{' '}
                {tipoNameById.get(r.tipoHabitacionId) ?? r.tipoHabitacionId} — Ingreso: {String(r.fechaIngreso).slice(0, 10)} — Salida:{' '}
                {String(r.fechaSalida).slice(0, 10)}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};

export default Home;
