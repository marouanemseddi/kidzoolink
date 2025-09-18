using kidzoolink.models.entities;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class ForgetPassword
{
    [Key]
    public Guid Id { get; set; }

    public int codeVerified { get; set; }

    public Guid userId { get; set; }

    [JsonIgnore]
    public user? user { get; set; }
}
