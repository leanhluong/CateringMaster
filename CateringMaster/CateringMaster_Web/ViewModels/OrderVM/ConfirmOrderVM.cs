public class ConfirmOrderVM
{
    public string OrderID { get; set; }
    public bool IsCancel { get; set; }
    public string? Reason { get; set; }
}