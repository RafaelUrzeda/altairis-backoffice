using Microsoft.AspNetCore.Mvc;
using AltairisBackoffice.Models;
using System.Collections.Generic;
using System.Linq;

namespace AltairisBackoffice.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HotelController : ControllerBase
    {
        private static List<Hotel> hoteles = new List<Hotel>
        {
            new Hotel(1, "Hotel A", "Calle Ficticia 123", "Ciudad A", "País A", "Descripción del hotel A"),
            new Hotel(2, "Hotel B", "Calle Ficticia 456", "Ciudad B", "País B", "Descripción del hotel B")
        };

        [HttpPost]
        public IActionResult AddHotel([FromBody] Hotel hotel)
        {
            hotel.Id = hoteles.Count == 0 ? 1 : hoteles.Max(h => h.Id) + 1;
            hoteles.Add(new Hotel(hotel.Id, hotel.Nombre, hotel.Direccion, hotel.Ciudad, hotel.Pais, hotel.Descripcion));
            return CreatedAtAction(nameof(GetHotelById), new { id = hotel.Id }, hotel);
        }

        // GET api/hotel?nombre=hotel&page=1&pageSize=20
        [HttpGet]
        public IActionResult GetAll([FromQuery] string? nombre, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0) pageSize = 20;
            if (pageSize > 200) pageSize = 200;

            var q = hoteles.AsEnumerable();

            if (!string.IsNullOrWhiteSpace(nombre))
            {
                var term = nombre.Trim();
                q = q.Where(h => !string.IsNullOrEmpty(h.Nombre) &&
                                 h.Nombre.Contains(term, System.StringComparison.OrdinalIgnoreCase));
            }

            var total = q.Count();
            var items = q
                .OrderBy(h => h.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return Ok(new { items, total, page, pageSize });
        }

        [HttpGet("{id}")]
        public IActionResult GetHotelById(int id)
        {
            var hotel = hoteles.FirstOrDefault(h => h.Id == id);
            if (hotel == null) return NotFound();
            return Ok(hotel);
        }

        // (Opcional) mantener /search por compatibilidad
        [HttpGet("search")]
        public IActionResult Search([FromQuery] string nombre)
        {
            if (string.IsNullOrWhiteSpace(nombre)) return Ok(hoteles);

            var term = nombre.Trim();
            var resultado = hoteles
                .Where(h => !string.IsNullOrEmpty(h.Nombre) &&
                            h.Nombre.Contains(term, System.StringComparison.OrdinalIgnoreCase))
                .ToList();

            return Ok(resultado);
        }
    }
}
