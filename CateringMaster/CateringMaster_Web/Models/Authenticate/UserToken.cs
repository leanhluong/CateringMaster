using System;

public class UserToken
{
    public Guid ID { get; set; }
    public Guid UserID { get; set; }
    public string? CustomerID { get; set; }
    public string Avatar { get; set; }
    public string FullName { get; set; }
    public string PhoneNumber { get; set; }
    public string Email { get; set; }
    public string Address { get; set; }
    public bool IsRememberPassword { get; set; }
    public string Token { get; set; }
    public DateTime ExpiredDate { get; set; }
    public DateTime CreateDate { get; set; }
    public DateTime TimeUpdateExpiredDateToDB { get; set; }
    public string IpAddress { get; set; }
    public int RoleType { get; set; }
    public bool IsFirstLogin { get; set; }

}
