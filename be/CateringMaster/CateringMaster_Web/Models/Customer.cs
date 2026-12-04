namespace CateringMaster_Web.Models
{
    public class Customer
    {
        public Guid CustomerId { get; set; }
        public string? CompanyName { get; set; }
        public string? CustomerCode { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string? RepresentID { get; set; }
        public string? HeadChefID { get; set; }
        public string? Taxcode { get; set; }
        public string? RepresentFullName { get; set; }
        public string? HeadChefFullName { get; set; }
        public bool IsActive { get; set; }
        public int? ContractStatus { get; set; }
        public string? ContractID { get; set; }

    }
}