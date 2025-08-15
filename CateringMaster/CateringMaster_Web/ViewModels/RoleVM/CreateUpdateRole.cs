using System.ComponentModel.DataAnnotations;

namespace CateringMaster_Web.ViewModels.RoleVM
{
    public class CreateUpdateRole
    {
        [Range(0, int.MaxValue, ErrorMessage = "ID nhóm quyền không hợp lệ")]
        public int RoleID { get; set; }
        [Required(ErrorMessage = "Bạn chưa nhập tên nhóm quyền")]
        [MaxLength(250, ErrorMessage = "Tên nhóm quyền lớn hơn 250 kí tự")]
        public string RoleName { get; set; }
        [Required(ErrorMessage = "Bạn chưa chọn loại nhóm quyền")]
        [Range(1, int.MaxValue, ErrorMessage = "Loại nhóm quyền không hợp lệ")]
        public int RoleType { get; set; }
        [MaxLength(250, ErrorMessage = "Mô tả lớn hơn 250 kí tự")]
        public string Description { get; set; }
        public List<long> ListFuntionID { get; set; }
        public List<Guid> ListUserID { get; set; } = new();
        public bool IsActive { get; set; }

        public List<Guid> ListCategoryPost { get; set; }
    }
}
