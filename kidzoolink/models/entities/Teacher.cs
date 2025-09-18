using System.ComponentModel.DataAnnotations.Schema;

namespace kidzoolink.models.entities
{
    public class Teacher :user
    {
        [NotMapped]
        public List<ClassRoom> ClassRooms { get; set; } = new List<ClassRoom>();
    }
}