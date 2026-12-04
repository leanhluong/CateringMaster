using CateringMaster_Web.Models;

namespace CateringMaster_Web.ViewModels
{
    public class UserModel
    {
        public string? UserID { get; set; }
        public string? FullName { get; set; }
        public int? Sex { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public DateTime? Birthday { get; set; }
        public string? Address { get; set; }
        public string? Avatar { get; set; }
    }

    public class UserUpdateModel
    {
        public string? UserID { get; set; }
        public string? FullName { get; set; }
        public int? Sex { get; set; }
        public string? PhoneNumber { get; set; }
        public DateTime? Birthday { get; set; }
        public string? Address { get; set; }
        public string? Avatar { get; set; }
    }

    public class UserModelList
    {
        public string? UserID { get; set; }
        public string? FullName { get; set; }
        public int? Sex { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public DateTime? Birthday { get; set; }
        public string? Address { get; set; }
        public string? Avatar { get; set; }
        public int? Status { get; set; }
        public bool IsActive { get; set; }
        public int RoleID { get; set; }
        public string? RoleName { get; set; }
    }
    public class ModelSearch
    {
        public string? UserName { get; set; }
        public string? FullName { get; set; }
        public int? Sex { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public string? RoleName { get; set; }
    }
    public class ListChef
    {
        public string? UserID { get; set; }
        public string? FullName { get; set; }
    }

}
