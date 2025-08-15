public class SearchMenuVM
{
    public string? CustomerID { get; set; }
    private DateTime _StartDate { get; set; }
    public DateTime StartDate
    {
        get => _StartDate; set
        {
            _StartDate = value.AddDays(-(int)value.DayOfWeek + (int)DayOfWeek.Monday);
        }
    }
    public DateTime EndDate { get => _StartDate.AddDays(6); }
}

public class SearchWeekMenuVM
{
    public string CustomerID { get; set; }
    private DateTime _StartDate { get; set; }
    public DateTime StartDate
    {
        get => _StartDate; set
        {
            if (value == DateTime.MinValue)
            {
                _StartDate = DateTime.MinValue;
            }
            else
            {
                _StartDate = value.AddDays(-(int)value.DayOfWeek + (int)DayOfWeek.Monday);
            }

        }
    }
    public int Status { get; set; } = 0;
    public int PageSize { get; set; }
    public int CurrentPage { get; set; }

}
