using System.Runtime.CompilerServices;

namespace CateringMaster_Web.ViewModels.FeedBackVM
{
    public class ListFeedBackVM
    {
        public string FeedbackID { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public string? CompanyName { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string ProcessNote { get; set; }
        public string Urls
        {
            set
            {
                Files = value.Split("()").ToList();

            }
        }
        public List<string> Files { get; set; }
        public int Status { get; set; }

    }


    public class ListFeedBackForCusVM
    {
        public string FeedbackID { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string ProcessNote { get; set; }
        public string Urls
        {
            set
            {
                Files = value.Split("()").ToList();

            }
        }
        public List<string> Files { get; set; }
        public int Status { get; set; }

    }
}
