using System.ComponentModel.DataAnnotations.Schema;
using System.Security.Cryptography;
using System.Text.Json.Serialization;

namespace kidzoolink.models.entities
{
    public class ClassRoom
    {

        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string age { get; set; } = string.Empty;
        public string picture { get; set; } = string.Empty;
        [JsonIgnore]
        public List<Teacher>? Teachers { get; set; } = new List<Teacher>();
        [JsonIgnore]
        public Guid establishmentId { get; set; }
        [JsonIgnore]
        public List<kid>? Kids { get; set; } = new List<kid>();

        [NotMapped]
        public int? nbrkids
        {
            get
            {
                return this.Kids.Count();
            }
        }


    }
}
