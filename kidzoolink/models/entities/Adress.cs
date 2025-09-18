using kidzoolink.models.entities;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class Adress
{
    [Key]
    public Guid Id { get; set; }

    public string latitude { get; set; } = string.Empty;
    public string longitude { get; set; } = string.Empty;
    public string location { get; set; } = string.Empty;

    public Guid userId { get; set; }

    [JsonIgnore]
    public user? user { get; set; }
}
