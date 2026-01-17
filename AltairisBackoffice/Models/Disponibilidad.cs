using System;

namespace AltairisBackoffice.Models
{
    public class Disponibilidad
    {
        public int Id { get; set; }
        public int TipoHabitacionId { get; set; }
        public DateTime Fecha { get; set; }
        public bool Disponible { get; set; }

        public Disponibilidad() {}

        public Disponibilidad(int id, int tipoHabitacionId, DateTime fecha, bool disponible)
        {
            Id = id;
            TipoHabitacionId = tipoHabitacionId;
            Fecha = fecha.Date;
            Disponible = disponible;
        }
    }
}
