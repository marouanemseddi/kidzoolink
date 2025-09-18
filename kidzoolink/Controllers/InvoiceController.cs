using kidzoolink.data;
using kidzoolink.models.dtos;
using kidzoolink.models.entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class InvoiceController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public InvoiceController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("add")]
    public async Task<IActionResult> AddInvoice([FromBody] InvoiceCreateDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        var client = await _context.users.FindAsync(dto.ParentId);
        if (client == null)
        {
            // Retourne null ou lance une exception
            throw new InvalidOperationException("Impossible de créer la facture : le client n'existe pas ou l'ID ne correspond pas.");
        }
        var invoice = new Invoice
        {
            Id = Guid.NewGuid(),
            ParentId = dto.ParentId,
            IssueDate = DateTime.UtcNow,
            DueDate = dto.DueDate,
            AmountExclTax = dto.AmountExclTax,
            montantpaye = dto.montantpaye,
            
            Status=dto.Status,
            Lines = dto.Lines.Select(l => new InvoiceLine
            {
                Id = Guid.NewGuid(),
                Description = l.Description,
                Quantity = l.Quantity,
                UnitPrice = l.UnitPrice,
                LineTotal = l.Quantity * l.UnitPrice,
                Type = l.Type
            }).ToList()
        };

        _context.Invoices.Add(invoice);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Facture ajoutée", facture = invoice });
    }


    // READ ALL
    [HttpGet]
    public async Task<IActionResult> GetAllfactures()
    {
        var invoices = await _context.Invoices
            .Include(i => i.Lines)
            .ToListAsync();

        return Ok(invoices);
    }

    // READ ONE
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Lines)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (invoice == null)
            return NotFound(new { message = "Facture introuvable" });

        return Ok(invoice);
    }

    // UPDATE
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateInvoice(Guid id, [FromBody] InvoiceUpdateDto dto)
    {
        var invoice = await _context.Invoices
            .FirstOrDefaultAsync(i => i.Id == id);

        if (invoice == null)
            return NotFound(new { message = "Facture introuvable" });

        // Mise à jour des champs
        invoice.DueDate = dto.DueDate;
        invoice.ParentId = dto.ParentId;
        invoice.AmountExclTax = dto.AmountExclTax;
        invoice.montantpaye = dto.montantpaye;
        invoice.Status = (InvoiceStatus)dto.status;

        // Supprimer explicitement les anciennes lignes
        var oldLines = await _context.InvoiceLines
            .Where(l => l.InvoiceId == invoice.Id)
            .ToListAsync();
        _context.InvoiceLines.RemoveRange(oldLines);

        // Ajouter les nouvelles lignes
        foreach (var line in dto.Lines)
        {
            var newLine = new InvoiceLine
            {
                Id = Guid.NewGuid(),
                Description = line.Description,
                Quantity = line.Quantity,
                UnitPrice = line.UnitPrice,
                LineTotal = line.Quantity * line.UnitPrice,
                InvoiceId = invoice.Id
            };
            _context.InvoiceLines.Add(newLine);
        }

        try
        {
            await _context.SaveChangesAsync();
            return Ok(new { message = "Facture mise à jour", facture = invoice });
        }
        catch (DbUpdateConcurrencyException)
        {
            return Conflict(new { message = "Erreur de concurrence : la facture ou ses lignes ont été modifiées ou supprimées." });
        }
    }


    // DELETE
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteInvoice(Guid id)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Lines)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (invoice == null)
            return NotFound(new { message = "Facture introuvable" });

        _context.InvoiceLines.RemoveRange(invoice.Lines);
        _context.Invoices.Remove(invoice);

        await _context.SaveChangesAsync();
        return Ok(new { message = "Facture supprimée" });
    }
}
