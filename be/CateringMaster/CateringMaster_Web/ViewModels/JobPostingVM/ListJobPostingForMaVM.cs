namespace CateringMaster_Web.ViewModels.JobPostingVM
{
    public class ListJobPostingForMaVM
    {
        public string JobPostingID { get; set; }
        public string Title { get; set; }
        public string Department { get; set; }
        public int NumberOfVacancies { get; set; }
        public string JobDescription { get; set; }
        public string JobRequirements { get; set; }
        public string SalaryRange { get; set; }
        public string Location { get; set; }
        public string EmploymentType { get; set; }
        public DateTime PublishDate { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime UpdatedDate { get; set; }
        public string CreatedBy { get; set; }
        public string Url { get; set; }
        public bool IsPublic { get; set; }

    }
}
