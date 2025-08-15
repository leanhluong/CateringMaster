using System.ComponentModel.DataAnnotations;

public class CancelCusVM
{
    public string CustomerID { get; set; }
    [Required(ErrorMessage = "Lý do không được để trống")]
    public string Reason { get; set; }

}
