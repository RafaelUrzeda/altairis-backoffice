var builder = WebApplication.CreateBuilder(args);

// Habilitar CORS para permitir solicitudes desde cualquier origen
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()   // Permite cualquier origen (útil para desarrollo con frontend en otro puerto)
               .AllowAnyMethod()   // Permite cualquier método HTTP (GET, POST, PUT, DELETE)
               .AllowAnyHeader();  // Permite cualquier cabecera HTTP
    });
});

// Añadir servicios de controladores
builder.Services.AddControllers();

var app = builder.Build();

// Configurar Kestrel para escuchar en el puerto 5000
app.Urls.Add("http://localhost:5000");  // Forzar a que la aplicación se ejecute en el puerto 5000

// Usar CORS
app.UseCors("AllowAll");

app.UseRouting();

// Mapeo de controladores (con la ruta correspondiente)
app.MapControllers();

app.Run();
