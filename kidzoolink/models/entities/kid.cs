using Pipelines.Sockets.Unofficial.Arenas;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace kidzoolink.models.entities
{
    public class kid
    {
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid Id { get; set; }
        public string firstName { get; set; } = string.Empty;
        public string lastName { get; set; } = string.Empty;
        public string picture { get; set; } = string.Empty;
        public string surName { get; set; } = string.Empty;
        public string login { get; set; } = string.Empty;
        public string password { get; set; } = string.Empty;
        public DateTime DateOfBirthday { get; set; } = new DateTime();
        public genre genre { get; set; }
        public DateTime createdAt { get; set; } = new DateTime();
        public string CodeFaceRecognition { get; set; }
        [ForeignKey("ClassRoom")]
        public Guid classRoomId { get; set; }

        public ClassRoom ClassRoom { get; set; }

        public List<Parent>? parents { get; set; } = new List<Parent>();


    }
}
