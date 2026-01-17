using Microsoft.AspNetCore.Mvc;
using AltairisBackoffice.Models;
using System.Collections.Generic;
using System.Linq;

namespace AltairisBackoffice.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TipoHabitacionController : ControllerBase
    {
        // Lista estática para almacenar los tipos de habitación
        private static List<TipoHabitacion> tiposHabitacion = new List<TipoHabitacion>
        {
            new TipoHabitacion(1, "Individual", "Habitación individual", 1),
            new TipoHabitacion(2, "Doble", "Habitación doble", 1),
            new TipoHabitacion(3, "Suite", "Habitación suite", 1)
        };

        // Obtener todos los tipos de habitación
        [HttpGet]
        public IActionResult GetAllTipoHabitacion()
        {
            return Ok(tiposHabitacion);
        }

        // Obtener tipos de habitación por hotelId
        [HttpGet("hotel/{hotelId}")]
        public IActionResult GetTiposHabitacionByHotel(int hotelId)
        {
            var resultado = tiposHabitacion.Where(t => t.HotelId == hotelId).ToList();
            return Ok(resultado);
        }

        // Obtener un tipo de habitación por ID
        [HttpGet("{id}")]
        public IActionResult GetTipoHabitacionById(int id)
        {
            var tipoHabitacion = tiposHabitacion.FirstOrDefault(t => t.Id == id);
            if (tipoHabitacion == null)
                return NotFound();
            return Ok(tipoHabitacion);
        }

        // Crear un nuevo tipo de habitación
        [HttpPost]
        public IActionResult AddTipoHabitacion([FromBody] TipoHabitacion tipoHabitacion)
        {
            tipoHabitacion.Id = tiposHabitacion.Count + 1;
            tiposHabitacion.Add(new TipoHabitacion(tipoHabitacion.Id, tipoHabitacion.Nombre, tipoHabitacion.Descripcion, tipoHabitacion.HotelId));
            return CreatedAtAction(nameof(GetTipoHabitacionById), new { id = tipoHabitacion.Id }, tipoHabitacion);
        }
    }
}
