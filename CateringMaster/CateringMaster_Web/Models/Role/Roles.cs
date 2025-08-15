public class Roles
{
    public int RoleID { get; set; }
    public string RoleName { get; set; }
    public int RoleType { get; set; }
    public string Description { get; set; }
    public bool IsDelete { get; set; }
    public string AccountId { get; set; }
    public int CategoryId { get; set; }
    public string Identity { get; set; }
    public int Type { get; set; }
    public string FunctionCategoryName { get; set; }
    public int FunctionId { get; set; }
    public string FunctionName { get; set; }
    public string ApiUrl { get; set; }
    public string ButtonShow { get; set; }
    public bool IsChecked { get; set; }
    public int Order { get; set; }
}
public class Role
{
    public long RoleID { get; set; }
    public string RoleName { get; set; }
    public string Description { get; set; }
    //[JsonIgnore]
    public bool IsDelete { get; set; }
    public string LastUpdate { get; set; }
    public string RoleType { get; set; }
    public int Type { get; set; }
}
