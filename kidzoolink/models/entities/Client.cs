
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace kidzoolink.models.entities
{
    public class Client :user

    {
        [JsonIgnore]
        public Guid establishmentId { get; set; }
        public int activate { get; set; }
        public string matriclule_fiscal { get; set; }
        public string Adresse { get; set; } = string.Empty;

    }
}
