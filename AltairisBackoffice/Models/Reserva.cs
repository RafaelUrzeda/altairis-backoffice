namespace AltairisBackoffice.Models
{
    public class Reserva
    {
        public int Id { get; set; }
        public int TipoHabitacionId { get; set; }  // Tipo de habitación reservada
        public int HotelId { get; set; }  // Hotel donde se realiza la reserva
        public DateTime FechaReserva { get; set; }  // Fecha en la que se realizó la reserva
        public DateTime FechaIngreso { get; set; }  // Fecha de ingreso del cliente
        public DateTime FechaSalida { get; set; }  // Fecha de salida del cliente
        public string Cliente { get; set; }  // Nombre del cliente que realiza la reserva
    }
}
