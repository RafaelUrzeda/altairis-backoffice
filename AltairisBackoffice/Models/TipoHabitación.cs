public class TipoHabitacion
{
    public int Id { get; set; }
    public string Nombre { get; set; }
    public string Descripcion { get; set; }
    public int HotelId { get; set; }

    // Constructor para inicializar valores
    public TipoHabitacion(int id, string nombre, string descripcion, int hotelId)
    {
        Id = id;
        Nombre = nombre;
        Descripcion = descripcion;
        HotelId = hotelId;
    }
}
