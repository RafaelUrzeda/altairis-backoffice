using Microsoft.AspNetCore.Mvc;
using AltairisBackoffice.Models;
using System;
using System.Collections.Generic;
using System.Linq;

namespace AltairisBackoffice.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DisponibilidadController : ControllerBase
    {
        private static List<Disponibilidad> disponibilidad = new List<Disponibilidad>();

        // GET api/disponibilidad?tipoHabitacionId=1&from=2026-01-01&to=2026-01-07
        [HttpGet]
        public IActionResult Get([FromQuery] int? tipoHabitacionId, [FromQuery] string? from, [FromQuery] string? to)
        {
            DateTime? dFrom = null;
            DateTime? dTo = null;

            if (!string.IsNullOrWhiteSpace(from))
            {
                if (!DateTime.TryParse(from, out var parsed)) return BadRequest(new { message = "Fecha 'from' inválida (usa YYYY-MM-DD)." });
                dFrom = parsed.Date;
            }
            if (!string.IsNullOrWhiteSpace(to))
            {
                if (!DateTime.TryParse(to, out var parsed)) return BadRequest(new { message = "Fecha 'to' inválida (usa YYYY-MM-DD)." });
                dTo = parsed.Date;
            }

            var q = disponibilidad.AsEnumerable();

            if (tipoHabitacionId.HasValue && tipoHabitacionId.Value > 0)
                q = q.Where(x => x.TipoHabitacionId == tipoHabitacionId.Value);

            if (dFrom.HasValue) q = q.Where(x => x.Fecha.Date >= dFrom.Value);
            if (dTo.HasValue) q = q.Where(x => x.Fecha.Date <= dTo.Value);

            return Ok(q.OrderBy(x => x.Fecha).ToList());
        }

        public class DisponibilidadRangoDto
        {
            public int TipoHabitacionId { get; set; }
            public DateTime FechaInicio { get; set; }
            public DateTime FechaFin { get; set; }
            public bool Disponible { get; set; }
        }

        // POST api/disponibilidad/rango
        // body: { "tipoHabitacionId": 1, "fechaInicio":"2026-01-01", "fechaFin":"2026-01-07", "disponible": true }
        [HttpPost("rango")]
        public IActionResult SetRango([FromBody] DisponibilidadRangoDto dto)
        {
            if (dto.TipoHabitacionId <= 0)
                return BadRequest(new { message = "TipoHabitacionId inválido." });

            var start = dto.FechaInicio.Date;
            var end = dto.FechaFin.Date;
            if (end < start)
                return BadRequest(new { message = "FechaFin no puede ser anterior a FechaInicio." });

            for (var day = start; day <= end; day = day.AddDays(1))
            {
                var existing = disponibilidad.FirstOrDefault(x => x.TipoHabitacionId == dto.TipoHabitacionId && x.Fecha.Date == day);
                if (existing == null)
                {
                    var newId = disponibilidad.Count == 0 ? 1 : disponibilidad.Max(x => x.Id) + 1;
                    disponibilidad.Add(new Disponibilidad(newId, dto.TipoHabitacionId, day, dto.Disponible));
                }
                else
                {
                    existing.Disponible = dto.Disponible;
                }
            }

            return Ok(new { message = "Disponibilidad actualizada." });
        }

        // PUT api/disponibilidad/toggle?tipoHabitacionId=1&fecha=2026-01-03
        [HttpPut("toggle")]
        public IActionResult Toggle([FromQuery] int tipoHabitacionId, [FromQuery] string fecha)
        {
            if (tipoHabitacionId <= 0) return BadRequest(new { message = "TipoHabitacionId inválido." });
            if (!DateTime.TryParse(fecha, out var d)) return BadRequest(new { message = "Fecha inválida (usa YYYY-MM-DD)." });

            var day = d.Date;
            var existing = disponibilidad.FirstOrDefault(x => x.TipoHabitacionId == tipoHabitacionId && x.Fecha.Date == day);
            if (existing == null)
            {
                var newId = disponibilidad.Count == 0 ? 1 : disponibilidad.Max(x => x.Id) + 1;
                var created = new Disponibilidad(newId, tipoHabitacionId, day, true);
                disponibilidad.Add(created);
                return Ok(created);
            }

            existing.Disponible = !existing.Disponible;
            return Ok(existing);
        }
    }
}
