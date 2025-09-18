namespace kidzoolink.models.dtos;

public class InvoiceLineDto
{
    public string Description { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Discount { get; set; }
    public string Type { get; set; } // ✅ ce champ est essentiel ici
}
