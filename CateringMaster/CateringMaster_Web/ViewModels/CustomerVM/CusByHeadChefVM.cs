public class CusByHeadChefVM
{
    public string CustomerID { get; set; }
    public string CustomerCode { get; set; }
    public string? CompanyName { get; set; }
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public string? Address { get; set; }
    public string? RepresentID { get; set; }

    public string? RepresentFullName { get; set; }
    public string? RepresentPhone { get; set; }
    public string? RepresentEmail { get; set; }
    public bool IsActive { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get => FromDate.AddDays(6);}
    public int? WeeklyMenuStatus { get; set; }
    public bool IsDraft { get; set; }
}
