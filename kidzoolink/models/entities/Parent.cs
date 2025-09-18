using System.ComponentModel.DataAnnotations.Schema;
using System.Security.Cryptography;

namespace kidzoolink.models.entities
{
    [NotMapped]
    public class Parent : user
    {
        public List<kid>? kids { get; set; } = new List<kid>();
    }
}