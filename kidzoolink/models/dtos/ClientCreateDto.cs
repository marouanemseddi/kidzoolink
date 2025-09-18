using kidzoolink.models.entities;
using System.ComponentModel.DataAnnotations;

namespace kidzoolink.models.dtos
{
    public class ClientCreateDto
    {
        [Required]
        public string Nom { get; set; }

        [Required]
        public string photo { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Phone]
        public string Telephone { get; set; }

        public string Adresse { get; set; }

        [Required]
        public role Role { get; set; }
        public int activate { get; set; }
        public String matricule_fiscale { get; set; }
    }
}
