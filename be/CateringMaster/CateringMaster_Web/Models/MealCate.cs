namespace CateringMaster_Web.Models
{
    public class MealCate
    {
        public int MealCateID { get; set; }
        public string MealCateName { get; set; }
        public string Description { get; set; }
        public string Note { get; set; }
        public TimeSpan TimeBegin { get; set; }
        public TimeSpan TimeEnd { get; set; }
        public TimeSpan? TimeRequire { get; set; }
        public int? ParentID { get; set; }
        public int MenuGroupID { get; set; }
    }
}
