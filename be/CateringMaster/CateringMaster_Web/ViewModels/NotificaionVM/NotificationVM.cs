public class NotificationVM
{
    public string NotificationID { get; set; }
    public string UserID { get; set; }
    public string Title { get; set; }
    public string Content { get; set; }
    public string RedirectUrl { get; set; }
    public bool IsRead { get; set; }
    public DateTime ReadDate { get; set; }
    public DateTime CreatedDate { get; set; }
    public int Type { get; set; }
}
