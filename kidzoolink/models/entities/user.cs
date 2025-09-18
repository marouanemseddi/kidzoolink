using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace kidzoolink.models.entities
{
    public class user
    {
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public role role { get; set; }

        [Required]
        public string Email { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public bool isVerified { get; set; }

        // Toujours présent, pas nullable
        public Adress? Adresses { get; set; } 

        public string Photo { get; set; } = string.Empty;

        public int phone { get; set; }

        // ✅ Rendus optionnels
        public VerifiedEmail? VerifiedEmail { get; set; }

        public ForgetPassword? forgetPassword { get; set; }
          public int NombreEnfants { get; set; }
    }
}
