using CateringMaster_Web.Models;

public class CategoryPostVM : CategoryPost
{
    public List<CategoryPost> SubCatePost { get; set; }
}
