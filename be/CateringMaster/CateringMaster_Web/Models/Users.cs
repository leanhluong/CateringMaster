using Newtonsoft.Json;
using System;

public class Users
{
    [JsonIgnore]
    public Guid UserID { get; set; }
    public string? CustomerID { get; set; }
    public string FullName { get; set; }
    public string Avatar { get; set; }
    public string PhoneNumber { get; set; }
    public string Address { get; set; }
    public string Email { get; set; }
    public string Mobile { get; set; }
    [JsonIgnore]
    public string Password { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreateDate { get; set; }
    public DateTime Birthday { get; set; }
    public int RoleType { get; set; }
    public int Sex { get; set; }
    public bool IsFirstLogin { get; set; }

}
