using Microsoft.AspNetCore.Mvc;
using AltairisBackoffice.Models;
using System.Collections.Generic;
using System.Linq;

namespace AltairisBackoffice.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReservaController : ControllerBase
    {
        private static List<Reserva> reservas = new List<Reserva>();

        // Registrar una nueva reserva
        [HttpPost]
        public IActionResult AddReserva([FromBody] Reserva reserva)
        {
            // Validar que el hotel y tipo de habitación sean válidos
            if (reserva.HotelId == 0 || reserva.TipoHabitacionId == 0)
            {
                return BadRequest("Debe seleccionar un hotel y tipo de habitación.");
            }

            // Asignar un nuevo ID a la reserva
            reserva.Id = reservas.Count + 1;
            reservas.Add(reserva);

            return CreatedAtAction(nameof(GetReservaById), new { id = reserva.Id }, reserva);
        }

        // Obtener todas las reservas
        [HttpGet]
        public IActionResult GetAllReservas()
        {
            return Ok(reservas);
        }

        // Obtener una reserva por ID
        [HttpGet("{id}")]
        public IActionResult GetReservaById(int id)
        {
            var reserva = reservas.FirstOrDefault(r => r.Id == id);
            if (reserva == null)
                return NotFound();
            return Ok(reserva);
        }

        // Obtener reservas por TipoHabitacionId
        [HttpGet("tipo/{tipoHabitacionId}")]
        public IActionResult GetReservasByTipoHabitacion(int tipoHabitacionId)
        {
            var resultado = reservas.Where(r => r.TipoHabitacionId == tipoHabitacionId).ToList();
            return Ok(resultado);
        }
    }
}
