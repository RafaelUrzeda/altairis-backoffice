public class Hotel
{
    public int Id { get; set; }
    public string Nombre { get; set; }
    public string Direccion { get; set; }
    public string Ciudad { get; set; }
    public string Pais { get; set; }
    public string Descripcion { get; set; }

    // Constructor para inicializar valores
    public Hotel(int id, string nombre, string direccion, string ciudad, string pais, string descripcion)
    {
        Id = id;
        Nombre = nombre;
        Direccion = direccion;
        Ciudad = ciudad;
        Pais = pais;
        Descripcion = descripcion;
    }
}
