using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels.JobPostingVM
{
    public class CreateJobPostingVM
    {
        [Required]
        public string Title { get; set; }
        public string Department { get; set; }
        [Required]
        public string JobDescription { get; set; }
        [Required]
        public string JobRequirements { get; set; }
        [Required]
        public string? SalaryRange { get; set; }
        public string? Location { get; set; }
        public string? EmploymentType { get; set; }
        public int NumberOfVacancies { get; set; }
        public DateTime? PublishDate { get; set; }
        public string? Url { get; set; }

    }
}
