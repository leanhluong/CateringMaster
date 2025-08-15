
namespace CateringMaster_Web.ViewModels.Order
{
    public class OrderListVM
    {
        public string OrderID { get; set; }
        public DateTime OrderDate { get; set; }
        public double TotalPrice { get; set; }
        public int Status { get; set; }

    }

    public class OrderListForCustomerVM
    {
        public string OrderID { get; set; }
        public string OrderCode { get; set; }
        public string CompanyName { get; set; }
        public string Address { get; set; }
        public int Type { get; set; }
        public DateTime OrderDate { get; set; }
        public TimeSpan? TimeOrder { get; set; }
        public double TotalPrice { get; set; }
        public int Status { get; set; }
        public string MealCateName { get; set; }
        public TimeSpan TimeBegin { get; set; }
        public TimeSpan TimeEnd { get; set; }
        public string Notes { get; set; }
        public bool IsCancel { get; set; }
        public string HCName { get; set; }
        public string HCPhone { get; set; }
        public string HCMail { get; set; }
        public string DriverName { get; set; }
        public string DriverPhone { get; set; }
        public List<OrderDetailForCVM>? OrderDetail { get; set; } = new List<OrderDetailForCVM>();

    }

    public class OrderListForHeadChefVM
    {
        public string OrderID { get; set; }
        public string OrderCode { get; set; }
        public string CompanyName { get; set; }
        public string Address { get; set; }
        public DateTime OrderDate { get; set; }
        public TimeSpan? TimeOrder { get; set; }
        public TimeSpan? TimeBegin { get; set; }
        public TimeSpan? TimeEnd { get; set; }
        public int Status { get; set; }
        public string Notes { get; set; }
        public bool IsConfirmMenu { get; set; }

        public List<OrderDetailForHcVM>? OrderDetail { get; set; } = new List<OrderDetailForHcVM>();

    }

    public class OrderDetailForHcVM
    {
        public string OrderID { get; set; }
        public int? EstimatedQuantity { get; set; }
        public int? ActualQuantity { get; set; }
        public double? Price { get; set; }
        public string MealName { get; set; }
        public bool IsDraft { get; set; }
        public string Dishes { set
            {
                listDish = value.Split(";").ToList();
            }
        }
        public List<string> listDish { get; set; }
    }

    public class OrderListForDriverVM
    {
        public string CompanyName { get; set; }
        public string OrderID { get; set; }
        public string FullName { get; set; }
        public string PhoneNumber { get; set; }
        public string Address { get; set; }
        public DateTime OrderDate { get; set; }
        public int Status { get; set; }
        public List<OrderDetailForCVM>? OrderDetail { get; set; } = new List<OrderDetailForCVM>();

    }

    public class OrderDetailForCVM
    {
        public string OrderID { get; set; }
        public string? MenuOrderID { get; set; }
        public string? MealName { get; set; }
        public int? EstimatedQuantity { get; set; }
        public int? ActualQuantity { get; set; }
        public double? TotalPrice { get; set; }
        public double? Price { get; set; }
    }


    public class OrderListForManage : OrderListForCustomerVM
    {
        public string CompanyName { get; set; }
        public string CustomerAddress { get; set; }
        public string CustomerEmail { get; set; }
        public string CustomerPhoneNumber { get; set; }

        public List<OrderDetailForCVM>? OrderDetail { get; set; } = new List<OrderDetailForCVM>();

    }
}
