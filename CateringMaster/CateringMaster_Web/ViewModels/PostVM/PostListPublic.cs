public class PostListPublic
{
    public string PostID { get; set; }
    public string Title { get; set; }
    public string CoverImageUrl { get; set; }
    public string Summary { get; set; }
    public bool IsPublic { get; set; } = true;
    public DateTime PublishDate { get; set; }
}

