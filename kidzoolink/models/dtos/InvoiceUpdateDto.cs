using System.ComponentModel.DataAnnotations;

namespace kidzoolink.models.dtos
{
    public class InvoiceUpdateDto
    {
        [Required] public Guid ParentId { get; set; }
        public DateTime DueDate { get; set; }
        public decimal AmountExclTax { get; set; }
        public decimal montantpaye { get; set; }
        public decimal status { get; set; }
        public List<InvoiceLineDto> Lines { get; set; }
    }

}
