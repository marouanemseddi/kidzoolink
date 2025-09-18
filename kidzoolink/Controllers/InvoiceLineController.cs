using kidzoolink.data;
using kidzoolink.models.entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace kidzoolink.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InvoiceLineController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public InvoiceLineController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/invoiceline/{invoiceId}
        [HttpGet("{Id:guid}")]
        public IActionResult GetLinesByid(Guid Id)
        {
            var invoice = _context.Invoices
                                  .Include(i => i.Lines)
                                  .FirstOrDefault(i => i.Id == Id);

            if (invoice == null)
                return NotFound(new { message = "ligne non trouvée" });

            return Ok(invoice.Lines);
        }

        // POST: api/invoiceline/add
        [HttpPost("add")]
        public IActionResult AddLine([FromBody] InvoiceLine line)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            line.Id = Guid.NewGuid();
            line.LineTotal = line.Quantity * line.UnitPrice;

            _context.InvoiceLines.Add(line);

            try
            {
                _context.SaveChanges();
                return Ok(new { message = "Ligne ajoutée avec succès", lineId = line.Id });
            }
            catch (DbUpdateException ex)
            {
                return StatusCode(500, new { message = "Erreur lors de l'ajout", detail = ex.InnerException?.Message });
            }
        }

        // PUT: api/invoiceline/{id}
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateLine(Guid id, [FromBody] InvoiceLine updatedLine)
        {
            var existingLine = await _context.InvoiceLines.FindAsync(id);
            if (existingLine == null)
                return NotFound(new { message = "Ligne non trouvée" });

            existingLine.Description = updatedLine.Description;
            existingLine.Type = updatedLine.Type;
            existingLine.Quantity = updatedLine.Quantity;
            existingLine.UnitPrice = updatedLine.UnitPrice;
            existingLine.Discount = updatedLine.Discount;
            existingLine.LineTotal = updatedLine.Quantity * updatedLine.UnitPrice;

            try
            {
                await _context.SaveChangesAsync();
                return Ok(new { message = "Ligne mise à jour" });
            }
            catch (DbUpdateConcurrencyException)
            {
                return Conflict(new { message = "Conflit de mise à jour détecté" });
            }
        }

        // DELETE: api/invoiceline/{id}
        [HttpDelete("{id:guid}")]
        public IActionResult DeleteLine(Guid id)
        {
            var line = _context.InvoiceLines.Find(id);
            if (line == null)
                return NotFound(new { message = "Ligne non trouvée" });

            _context.InvoiceLines.Remove(line);

            try
            {
                _context.SaveChanges();
                return NoContent(); // 204
            }
            catch (DbUpdateException ex)
            {
                return StatusCode(500, new { message = "Erreur lors de la suppression", detail = ex.InnerException?.Message });
            }
        }
    }
}
