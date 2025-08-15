namespace CateringMaster_Web.Models
{
    public class Post
    {
        public string PostID { get; set; }
        public string Title { get; set; }
        public string CoverImageUrl { get; set; }
        public string Summary { get; set; }
        public string Content { get; set; }
        public bool IsPublic { get; set; } = true;
        public DateTime PublishDate { get; set; }
        public string CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }

    }
}
