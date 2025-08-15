using CommonLBR.BaseCommon;
using System.Data;

namespace CateringMaster_Web.Cached
{
    public class DataCached
    {
        public static string GetListFunction<T>(out List<T> data)
        {
            data = new List<T>();
            string msg = DBM.ExecStore("usp_Function_GetAll", out DataTable lstFuntion);
            if (msg.Length > 0) return msg;
            if (lstFuntion == null || lstFuntion.Rows.Count == 0) return $"";
            msg = Converter.DataTableToList(lstFuntion, out List<T> lst);
            if (msg.Length > 0) return msg;

            data = lst;
            return "";
        }

        public static string GetUserFuntion<T>(Guid? UserId, out List<T> data)
        {
            data = new List<T>();
            string msg = DBM.ExecStore("usp_Role_GetFunctionByUserId", new { UserId }, out DataTable lstFuntion);
            if (msg.Length > 0) return msg;
            if (lstFuntion == null || lstFuntion.Rows.Count == 0) return $"";
            msg = Converter.DataTableToList(lstFuntion, out List<T> lst);
            if (msg.Length > 0) return msg;

            data = lst;
            return "";
        }

        public static string GetAllFunctionCategory<T>(out List<T> data)
        {
            data = new List<T>();

            string msg = DBM.ExecStore("sp_FunctionCategory_GetAllForCached", out DataTable lstFunctionCategory);
            if (msg.Length > 0) return msg;
            if (lstFunctionCategory == null || lstFunctionCategory.Rows.Count == 0) return $"";

            msg = Converter.DataTableToList(lstFunctionCategory, out List<T> lst);
            if (msg.Length > 0) return msg;

            data = lst;
            return "";
        }

        public static string GetAllRole<T>(out List<T> data)
        {
            data = new List<T>();
            string msg = DBM.ExecStore("sp_Role_GetAllForCached", out DataTable lstRole);
            if (msg.Length > 0) return msg;
            if (lstRole == null || lstRole.Rows.Count == 0) return $"";

            msg = Converter.DataTableToList(lstRole, out List<T> lst);
            if (msg.Length > 0) return msg;

            data = lst;
            return "";
        }
    }
}
