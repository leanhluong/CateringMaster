namespace CateringMaster_Web.Constant
{
    public static class ExpiredTime
    {
        public const int ExpiredTimeCode = 120; // thời gian hết hạn của code 
    }

    public static class TabMenu
    {
        public const int Dashbroad = 1;
        public const int Role = 2;
    }

    public class ButtonShow
    {
        public static readonly string IsVisitTab = "IsVisitTab";                    // Check điều kiện hiển thị tab
        public static readonly string IsInsert = "IsInsert";                        // Thêm mới
        public static readonly string IsUpdate = "IsUpdate";                        // Chỉnh sửa
        public static readonly string IsDelete = "IsDelete";                        // Xóa
    }

    public class ContractStatus
    {
        public static readonly int Pending = 1;
        public static readonly int PREPARE = 2;
        public static readonly int ACTIVE = 3;
        public static readonly int CANCEL = 4;
        public static readonly int EXPIRED = 5;
        public static readonly int EXPIRED_SOON = 6;
        public static readonly int REJECT = 7;
        public static readonly int RENEWED = 8;
        
    }
    public class OrderStatus
    {
        public static readonly int Pending = 1;         // Mới tạo 
        public static readonly int Cancel = 2;          // Bị hủy
        public static readonly int Confirm = 3;         // Đã xác nhận
        public static readonly int Cooking = 4;         // Đang nấu
        public static readonly int Ready = 5;         // Đã nấu xong
        public static readonly int Delivering = 6;      // Đang giao
        public static readonly int Delivered = 7;       // Đã giao
        public static readonly int Done = 8;            // Hoàn thành
    }

    public class RoleType
    {
        public static readonly int Manager = 1; 
        public static readonly int Customer = 2; 
        public static readonly int HeadChef = 3;  
        public static readonly int Accountant = 4; 
        public static readonly int Driver = 5; 
        public static readonly int Supplier = 6; 
    }
    
    public class WeekMenuStatus
    {
        //public static readonly int Draft = 1;
        public static readonly int Pending = 1; 
        public static readonly int Cancel = 2;
        public static readonly int Confirm = 3; 
         
    }
}