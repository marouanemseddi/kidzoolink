using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace kidzoolink.models.entities;

public class InvoiceLine
{
    [Key]
    public Guid Id { get; set; }
    [ForeignKey("Invoice")]
    public Guid InvoiceId { get; set; }
    [Required, MaxLength(200)]
    public string Description { get; set; } = string.Empty;
  
    public string? Type { get;  set; }
    public int Quantity { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal UnitPrice { get; set; }

    // total calculé en DB (ou au service)
    [Column(TypeName = "decimal(18,2)")]
    public decimal LineTotal { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal Discount { get; set; }

    // FK
    [JsonIgnore]
    public Invoice Invoice { get; set; } 
}
