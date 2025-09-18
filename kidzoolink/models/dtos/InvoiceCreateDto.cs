using kidzoolink.models.entities;
using System.ComponentModel.DataAnnotations;

namespace kidzoolink.models.dtos;

public class InvoiceCreateDto
{
    [Required] public Guid ParentId { get; set; }

    public DateTime? DueDate { get; set; }

    [Required] public decimal AmountExclTax { get; set; }
    public decimal montantpaye { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    [Required, MinLength(1)]
    public List<InvoiceLineDto> Lines { get; set; } = new();
}
