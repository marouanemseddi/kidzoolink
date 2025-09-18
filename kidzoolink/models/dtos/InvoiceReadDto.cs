namespace kidzoolink.models.dtos;

public class InvoiceReadDto
{
    public Guid Id { get; set; }
    public Guid ParentId { get; set; }
    public DateTime IssueDate { get; set; }
    public DateTime? DueDate { get; set; }
    public decimal AmountExclTax { get; set; }
    public decimal Discount { get; set; }
  public decimal montantpaye { get; set; }
    public decimal Status { get; set; } 
    public IEnumerable<InvoiceLineDto>? Lines { get; set; }
}
