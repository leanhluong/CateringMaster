namespace CateringMaster_Web.Models
{
    public class CategoryPost
    {
        public int CategoryPostID { get; set; } 
        public string CategoryPostName { get; set; }
        public int ParentID { get; set; }
        public int Level { get; set; }
        public int Status { get; set; }
    }
}
