using System.Text.Json.Serialization;

namespace CateringMaster_Web.ViewModels.RoleVM
{
    public class RolesVM
    {
        public long RoleID { get; set; }
        public string RoleName { get; set; }
        public string Description { get; set; }
        public bool IsDelete { get; set; }
        public string LastUpdate { get; set; }
        public string RoleType { get; set; }
        public int Type { get; set; }

        [JsonIgnore]
        public string ListFunctionId { set { ListFunction = value.Split(',').Select(long.Parse).ToList(); ListFunction ??= new(); } }

        public List<long> ListFunction { get; set; } = new();
    }
}
