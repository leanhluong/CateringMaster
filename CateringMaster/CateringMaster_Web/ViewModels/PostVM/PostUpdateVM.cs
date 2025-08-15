public class PostUpdateVM
{
    public string PostID { get; set; }
    public string Title { get; set; }
    public string CoverImageUrl { get; set; }
    public string Summary { get; set; }
    public string Content { get; set; }
    public bool IsPublic { get; set; }
    public DateTime PublishDate { get; set; }
}