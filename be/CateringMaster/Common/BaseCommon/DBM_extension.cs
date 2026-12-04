using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CommonLBR.BaseCommon
{
    public static class DBM_extension
    {
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters) where T : class
        {
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.ExecStore();
        }
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters, out Guid v) where T : class
        {
            v = new Guid();
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.ExecStore("Guid", out _, out _, out _, out v);
        }
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters, out bool v) where T : class
        {
            v = false;
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.ExecStore("bool", out v, out _, out _, out _);
        }
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters, out long v) where T : class
        {
            v = 0;
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.ExecStore("long", out bool _, out v, out _, out _);
        }
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters, out int v) where T : class
        {
            v = 0;
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.ExecStore("int", out bool _, out _, out v, out _);
        }
        public static string ExecStore<T>(this DBM dbm, string storeName, T parameters, out string v) where T : class
        {
            v = "";
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            msg = dbm.ExecStore(out object outValue);
            if (msg.Length > 0) return msg;

            //if (outValue == null) return "Error: Out value is null @ExecStore with spName " + storeName + " and param " + GetListParam(parameters);
            if (outValue == null) return ""; // accept null value for out string

            v = Convert.ToString(outValue);

            return msg;
        }
        public static string GetOne<T, TL>(this DBM dbm, string storeName, T parameters, out TL v) where T : class where TL : class
        {
            v = default(TL);
            string msg = dbm.SetStoreNameAndParams(storeName, parameters);
            if (msg.Length > 0) return msg;
            return dbm.GetOne(out v);
        }

        public static string BulkCopy(this DBM dbm, DataTable dt, string DestinationTableName)
        {
            if (dbm == null) dbm = new DBM();
            return DBM.BulkCopy(dbm, dt, DestinationTableName);
        }

        static public string BulkMerge(this DBM dbm, DataTable dt, string DestinationTableName)
        {
            if (dbm == null) dbm = new DBM();
            return DBM.BulkMerge(dbm, dt, DestinationTableName);
        }
    }
}
