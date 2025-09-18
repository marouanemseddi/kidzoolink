using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace kidzoolink.models.entities;

public class Invoice
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid ParentId { get; set; }           // FK vers l’entité Parent (client)
    public Parent Parent { get; set; }   // navigation

    public DateTime IssueDate { get; set; } = DateTime.UtcNow;
    public DateTime? DueDate { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]

    public decimal AmountExclTax { get; set; }
    public decimal montantpaye { get; set; }

    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;

    // Navigations
    public ICollection<InvoiceLine> Lines { get; set; } = new List<InvoiceLine>();
    //public ICollection<Payment> Payments { get; set; } = new List<Payment>();
   
}
