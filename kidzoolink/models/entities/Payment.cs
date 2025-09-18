using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace kidzoolink.models.entities;

public class Payment
{
    [Key]
    public Guid Id { get; set; }

    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;

    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }

    [MaxLength(30)]
    public string Method { get; set; } = "Card";   // Card, BankTransfer…

    [MaxLength(100)]
    public string? Reference { get; set; }

    // FK
    public Guid InvoiceId { get; set; }
    public Invoice Invoice { get; set; } = null!;
}
