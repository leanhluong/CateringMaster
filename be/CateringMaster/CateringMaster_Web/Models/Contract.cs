namespace CateringMaster_Web.Models
{
    public class Contract
    {
        public string ContractID { get; set; }
        public DateTime StartDate { get; set; }
        public string CompanyName { get; set; }
        public string CustomerCode { get; set; }
        public DateTime EndDate { get; set; }
        public DateTime RenewDate { get; set; }
        public string CustomerID { get; set; }
        public int Status { get; set; }
        public int? OldStatus { get; set; }
        public bool IsConfirm { get; set; }
        public string Notes { get; set; }
        public DateTime CreatedDate { get; set; }
        public string CreatedBy { get; set; }


    }
}
