using System.Collections;
using System.Data;
using System.Data.Common;
using System.Data.SqlClient;
using Z.BulkOperations;

namespace CommonLBR.BaseCommon
{
    public class DBM : IDisposable
    {
        const string PREFIX_VARIABLE_SQL = "@";
        static public string ConnectionString { get; set; }
        public string DbName { get; set; }

        static public string AppSettingsDBKey = "MSSQL";
        public DbConnection conn { get; set; }
        public DbTransaction transac { get; set; }

        private string storeName = "";
        private Hashtable htParams = new Hashtable();

        private string queryString = "";

        public const int QueryTypeNoOutput = 1;
        public const int QueryTypeWithOutputs = 2;
        public const int QueryTypeGetDataTable = 3;
        public const int QueryTypeGetDataTableAndOutputs = 5;
        /// <summary>
        /// Constructor: khởi tạo ConnectionString default (theo key AppSettingsDBKey = "MSSQL") để sử dụng cho các hàm tĩnh. Các hàm tĩnh khi được gọi không cần truyền ConnectionString
        /// </summary>
        static DBM()
        {
            ConnectionString = Common.GetSettingWithDefault(AppSettingsDBKey, "");
        }
        static public DbConnection GetDbConnection(string ConnStr)
        {
            DbConnection conn;
            conn = new SqlConnection(ConnStr);

            return conn;
        }
        /// <summary>
        /// Constructor: tạo SqlConnection cho object DBM với ConnectionString được truyền vào
        /// </summary>
        public DBM()
        {
            conn = GetDbConnection(ConnectionString);
            DbName = conn.Database;
        }
        public DBM(SqlConnection SqlConn)
        {
            conn = SqlConn;
        }

        public DBM(DbConnection Conn)
        {
            conn = Conn;
        }

        public void OpenConnection()
        {
            if (conn.State != ConnectionState.Open) conn.Open();
        }
        public void CloseConnection()
        {
            if (transac == null)
            {
                if (conn.State != ConnectionState.Closed) conn.Close();
            }
        }
        public void BeginTransac()
        {
            if (conn.State != ConnectionState.Open) conn.Open();
            transac = conn.BeginTransaction();
        }
        public void CommitTransac()
        {
            if (transac != null)
            {
                transac.Commit();
                transac = null;
            }
            if (conn.State != ConnectionState.Closed) conn.Close();
        }
        public void RollBackTransac()
        {
            if (transac != null)
            {
                transac.Rollback();
                transac = null;
            }
            if (conn.State != ConnectionState.Closed) conn.Close();
        }

        /// <summary>
        /// 
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="storeName"></param>
        /// <param name="parameters"></param>
        /// <returns></returns>
        public string SetStoreNameAndParams<T>(string storeName, T parameters) where T : class
        {
            this.storeName = storeName;
            htParams.Clear();

            return AddParams(parameters);
        }
        /// <summary>
        /// 
        /// </summary>
        /// <returns></returns>
        public DBM ClearParams()
        {
            htParams.Clear();
            return this;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="parameters"></param>
        /// <returns></returns>
        public string AddParams<T>(T parameters) where T : class
        {
            return AddParams(ConnectionString, ref htParams, parameters);
        }
        /// <summary>
        /// 
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="strConnect"></param>
        /// <param name="htParams"></param>
        /// <param name="parameters"></param>
        static public string AddParams<T>(string strConnect, ref Hashtable htParams, T parameters) where T : class
        {
            if (parameters == null) return "Error: parameters is null @DBM.AddParams";

            string msg = "";
            try
            {
                var ps = typeof(T).GetProperties();
                foreach (var p in ps)
                    if (!p.Name.StartsWith("NonDB"))
                        htParams.Add(PREFIX_VARIABLE_SQL + p.Name, p.GetValue(parameters, null));
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }
        static string GetListParam<T>(T parameters) where T : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(ConnectionString, ref htParams, parameters);

            string sParam = "";
            if (htParams != null)
            {
                foreach (DictionaryEntry p in htParams)
                {
                    string value = "";

                    if (p.Value == null) value = "null";
                    else if (p.Value.GetType().IsArray) value = "Binary Type";
                    else value = p.Value.ToString();

                    sParam += p.Key.ToString() + " = " + value + ";";
                }
            }

            return sParam;
        }

        public static string Paging<T, TL>(string storeName, T parameters, out int Total, out List<TL> lt) where T : class where TL : class
        {
            lt = null; Total = 0;
            string text = GetList(storeName, parameters, new List<string> { "@Total" }, out List<Object> ltTotal, out lt);
            if (text.Length > 0)
            {
                return text;
            }
            Total = ltTotal[0].ToNumber(0);
            return "";
        }

        #region Các hàm convert từ 1 Row trong DataTable về 1 Object; từ 1 DataTable về 1 list các Object
        /// <summary>
        /// Hàm để lấy một đối tượng sau khi chạy lệnh SetStoreNameAndParams để điền các tham số đầu vào và tên store cần thực thi và có giá trị trả ra
        /// BSS.DBM dbm = new BSS.DBM();
        /// T obj = null;
        /// string err = obj.SetStoreNameAndParams("dbo.sp_LogActivity_SelectOne", new { ID = 1 }).ExecStore(out obj);
        /// </summary>
        /// <param name="oneItem">Đối tượng chứa giá trị sau khi chạy</param>
        /// <returns>Giá trị trả về rỗng là thành công, còn khác rỗng là lỗi</returns>
        public string GetOne<T>(out T oneItem) where T : class
        {
            return GetOne(this, ConnectionString, storeName, htParams, out oneItem);
        }
        /// <summary>
        /// Hàm để lấy danh sách đối tượng sau khi chạy lệnh SetStoreNameAndParams để điền các tham số đầu vào và tên store cần thực thi và có giá trị trả ra
        /// BSS.DBM dbm = new BSS.DBM();
        /// List lt = null;
        /// string err = obj.SetStoreNameAndParams("dbo.sp_LogActivity_SelectOne", new { ID = 1 }).ExecStore(out lt);
        /// </summary>
        /// <param name="list">List chứa giá trị sau khi chạy</param>
        /// <returns>Giá trị trả về rỗng là thành công, còn khác rỗng là lỗi</returns>
        public string GetList<T>(out List<T> list) where T : class
        {
            return GetList(this, storeName, htParams, out list);
        }

        static public string GetOne<T>(string storeName, out T oneItem) where T : class
        {
            return GetOne(ConnectionString, storeName, new { }, out oneItem);
        }
        static public string GetOne<T>(string strConnect, string storeName, out T oneItem) where T : class
        {
            return GetOne(strConnect, storeName, new { }, out oneItem);
        }
        static public string GetOne<T, TL>(string storeName, T parameters, out TL oneItem) where T : class where TL : class
        {
            return GetOne(ConnectionString, storeName, parameters, out oneItem);
        }
        /// <summary>
        /// Hàm tĩnh để lấy 1 đối tượng
        /// LogActivity objLogActivity = null;
        /// DataTable dt = null;
        /// string err = DBM.GetOne("dbo.sp_LogActivity_SelectOne", new { ID = 5 }, out objLogActivity);
        /// </summary>
        /// <typeparam name="T">Kiểu đối tượng chứa biến</typeparam>
        /// <typeparam name="TL">Kiểu đối tượng cần lấy</typeparam>
        /// <param name="strConnect"></param>
        /// <param name="storeName">Tên store</param>
        /// <param name="parameters">Đối tượng chứa biến chuyền vào</param>
        /// <param name="oneItem">Đối tượng trả ra</param>
        /// <returns>Giá trị trả về rỗng là thành công, còn khác rỗng là lỗi</returns>
        static public string GetOne<T, TL>(string strConnect, string storeName, T parameters, out TL oneItem) where T : class where TL : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(strConnect, ref htParams, parameters);

            return GetOne(null, strConnect, storeName, htParams, out oneItem);
        }

        static public string GetList<T>(string storeName, out List<T> list) where T : class
        {
            return GetList(ConnectionString, storeName, new { }, out list);
        }
        static public string GetList<T, TL>(string storeName, T parameters, out List<TL> list) where T : class where TL : class
        {
            return GetList(ConnectionString, storeName, parameters, out list);
        }
        static public string GetList<T, TL>(string storeName, T parameters, List<string> outVarNames, out List<object> outValues, out List<TL> list) where T : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(ConnectionString, ref htParams, parameters);

            return GetList(null, storeName, htParams, outVarNames, out outValues, out list);
        }
        static private string GetList<T>(DBM dbm, string storeName, Hashtable htParams, List<string> outVarNames, out List<object> outValues, out List<T> list)
        {
            string msg;
            list = null;
            outValues = null;

            DataTable dt = new DataTable();
            if (dbm == null) msg = ExecStore(ConnectionString, storeName, htParams, outVarNames, out outValues, out dt);
            else msg = dbm.ExecStore(out dt);

            if (msg.Length > 0) return msg;

            msg = Converter.DataTableToList(dt, out list);

            return msg;
        }
        static public string ExecStore(string strConnect, string storeName, Hashtable htParams, List<string> outVarNames, out List<object> outValues, out DataTable dt)
        {
            dt = null;

            string msg = ExecStore(strConnect, storeName, htParams, QueryTypeGetDataTableAndOutputs, outVarNames, out outValues);
            if (msg.Length > 0) return msg;

            if (outValues == null) return "Error: outValue is null @ExecStore";
            if (outValues.Count == 0) return "Error: outValue has no value @ExecStore";

            dt = outValues[outValues.Count - 1] as DataTable; // cast về DataTable. Trả về null nếu không cast được

            return msg;
        }
        /// <summary> 
        /// Hàm tĩnh để lấy danh sách đối tượng
        /// List clsLogActivity objListLogActivity = null;
        /// DataTable dt = null;
        /// string err = DBM.GetList("dbo.sp_LogActivity_SelectOne", new { ID = 5 }, out objListLogActivity); 
        /// </summary>
        /// <typeparam name="T">Kiểu đối tượng chứa biến</typeparam>
        /// <typeparam name="TL">Kiểu đối tượng cần lấy</typeparam>
        /// <param name="strConnect"></param>
        /// <param name="storeName">Tên store</param>
        /// <param name="parameters">Đối tượng chứa biến chuyền vào</param>
        /// <param name="list">Đối tượng trả ra</param>
        /// <returns>Giá trị trả về rỗng là thành công, còn khác rỗng là lỗi</returns>
        static public string GetList<T, TL>(string strConnect, string storeName, T parameters, out List<TL> list) where T : class where TL : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(strConnect, ref htParams, parameters);

            return GetList(null, strConnect, storeName, htParams, out list);
        }

        static private string GetOne<T>(DBM dbm, string strConnect, string storeName, Hashtable htParams, out T oneItem)
        {
            oneItem = default(T);

            List<T> list = null;
            string msg = GetList(dbm, strConnect, storeName, htParams, out list);
            if (msg.Length > 0) return msg;

            if (list == null) return "Error: list is null @DBM.GetOne";
            if (list.Count == 0) return "";

            oneItem = list[0];

            return msg;
        }
        static private string GetList<T>(DBM dbm, string storeName, Hashtable htParams, out List<T> list)
        {
            return GetList(dbm, ConnectionString, storeName, htParams, out list);
        }
        static private string GetList<T>(DBM dbm, string strConnect, string storeName, Hashtable htParams, out List<T> list)
        {
            string msg = "";
            list = null;

            DataTable dt = null;
            if (dbm == null) msg = ExecStore(strConnect, storeName, htParams, out dt);
            else msg = dbm.ExecStore(out dt);

            if (msg.Length > 0) return msg;

            msg = Converter.DataTableToList(dt, out list);

            return msg;
        }

        #endregion
        public string ExecStore()
        {
            List<object> outValue = null;
            return ExecStore(conn, transac, storeName, htParams, QueryTypeNoOutput, false, null, null, out outValue);
        }
        static public string ExecStore<T>(string storeName, T parameters) where T : class
        {
            List<object> outValues = null;
            return ExecStore(ConnectionString, storeName, parameters, QueryTypeNoOutput, null, out outValues);
        }
        #region One output: type Datatable
        /// <summary>
        /// ExecStore and return one output with type of DataTable
        /// </summary>
        /// <param name="storeName"></param>
        /// <param name="dt"></param>
        /// <returns></returns>
        static public string ExecStore(string storeName, out DataTable dt)
        {
            return ExecStore(ConnectionString, storeName, null, out dt);
        }
        static public string ExecStore(string strConnect, string storeName, out DataTable dt)
        {
            return ExecStore(strConnect, storeName, null, out dt);
        }
        static public string ExecStore<T>(string storeName, T parameters, out DataTable dt) where T : class
        {
            return ExecStore(ConnectionString, storeName, parameters, out dt);
        }
        static public string ExecStore<T>(string storeName, T parameters, string outVarName, out string v) where T : class
        {
            return ExecStore(ConnectionString, storeName, parameters, outVarName, out v);
        }
        static public string ExecStore<T>(string strConnect, string storeName, T parameters, string outVarName, out string v) where T : class
        {
            v = null;

            object outValue = null;
            string msg = ExecStore(strConnect, storeName, parameters, outVarName, out outValue);
            if (msg.Length > 0) return msg;

            //if (outValue == null) return "Error: Out value is null @ExecStore with spName " + storeName + " and param " + GetListParam(parameters);
            if (outValue == null) return ""; // accept null value for out string

            v = Convert.ToString(outValue);

            return msg;
        }
        static public string ExecStore<T>(string strConnect, string storeName, T parameters, string outVarName, out object v) where T : class
        {
            v = null;
            List<string> outVarNames = null;
            List<object> vs = null;

            if (!string.IsNullOrWhiteSpace(outVarName)) outVarNames = new List<string> { outVarName };
            string msg = ExecStore(strConnect, storeName, parameters, QueryTypeWithOutputs, outVarNames, out vs);
            if (msg.Length > 0) return msg;

            if (vs == null) return "Error: outValue is null @ExecStore with spName " + storeName + " and param " + GetListParam(parameters);
            if (vs.Count == 0) return "Error: outValue has no value @ExecStore with spName " + storeName + " and param " + GetListParam(parameters);

            v = vs[0];
            return "";
        }
        static private string ExecStore<T>(string strConnect, string storeName, T parameters, int queryType, List<string> outVarNames, out List<object> outValues) where T : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(strConnect, ref htParams, parameters);

            return ExecStore(strConnect, storeName, htParams, queryType, outVarNames, out outValues);

        }
        static public string ExecStore<T>(string strConnect, string storeName, T parameters, out DataTable dt) where T : class
        {
            Hashtable htParams = new Hashtable();
            AddParams(strConnect, ref htParams, parameters);

            return ExecStore(strConnect, storeName, htParams, out dt);
        }
        static public string ExecStore(string strConnect, string storeName, Hashtable htParams, out DataTable dt)
        {
            dt = null;

            List<object> outValue = null;
            string msg = ExecStore(strConnect, storeName, htParams, QueryTypeGetDataTable, null, out outValue);
            if (msg.Length > 0) return msg;

            if (outValue == null) return "Error: outValue is null @ExecStore";
            if (outValue.Count == 0) return "Error: outValue has no value @ExecStore";

            dt = outValue[0] as DataTable; // cast về DataTable. Trả về null nếu không cast được

            return msg;
        }
        #endregion
        public string ExecStore(out object outValue)
        {
            outValue = null;

            List<object> outValues = null;
            string msg = "";
            msg = ExecStore(conn, transac, storeName, htParams, QueryTypeWithOutputs, false, null, null, out outValues);
            if (msg.Length > 0) return msg;

            if (outValues == null) return "Error: outValue is null @ExecStore with spName " + storeName + " and param " + GetListParam(htParams);
            if (outValues.Count == 0) return "Error: outValue has no value @ExecStore with spName " + storeName + " and param " + GetListParam(htParams);

            outValue = outValues[0];

            return "";
        }
        public string ExecStore(string type, out bool b, out long l, out int i, out Guid g)
        {
            b = false; l = 0; i = 0; g = Guid.Empty;

            string msg = ExecStore(out object outValue);
            if (msg.Length > 0) return msg;

            return ExecStore(type, outValue, storeName, GetListParam(htParams), out b, out l, out i, out g);
        }
        static public string ExecStore(string type, object outValue, string storeName, string strParams, out bool b, out long l, out int i, out Guid g)
        {
            b = false; l = 0; i = 0; g = Guid.Empty;

            if (outValue == null) return "Error: Out value is null @ExecStore with spName " + storeName + " and param " + strParams;

            string msg = "Error: Cannot convert out value to " + type + " @ExecStore with spName " + storeName + " and param " + strParams;
            switch (type)
            {
                case "bool": if (!bool.TryParse(outValue.ToString(), out b)) return msg; break;
                case "long": if (!long.TryParse(outValue.ToString(), out l)) return msg; break;
                case "int": if (!int.TryParse(outValue.ToString(), out i)) return msg; break;
                case "Guid": if (!Guid.TryParse(outValue.ToString(), out g)) return msg; break;

                default: return "ExecStore_BLI Error: Type " + type + " is unknown";
            }

            return "";
        }
        static private string ExecStore(string strConnect, string storeName, Hashtable htParams, int queryType, List<string> outVarNames, out List<object> outValues)
        {
            outValues = null;
            if (string.IsNullOrWhiteSpace(strConnect)) return "Error: Connection string is null or empty @ExecStore";

            DbConnection conn = new SqlConnection(strConnect);
            var msg = ExecStore(conn, null, storeName, htParams, queryType, false, null, outVarNames, out outValues);
            conn?.Dispose();

            return msg;
        }

        /// <summary>
        /// Hàm thực thi các store sau khi chạy lệnh SetStoreNameAndParams để điền các tham số đầu vào và tên store cần thực thi và có giá trị trả ra
        /// BSS.DBM dbm = new BSS.DBM();
        /// DataTable dt = null;
        /// string err = obj.SetStoreNameAndParams("dbo.sp_LogActivity_SelectOne", new { ID = 1 });
        /// err = ExecStore(out dt);
        /// </summary>
        /// <param name="dt">Table chứa giá trị sau khi chạy</param>
        /// <returns>Giá trị trả về rỗng là thành công, còn khác rỗng là lỗi</returns>
        public string ExecStore(out DataTable dt)
        {
            dt = null;

            List<object> outValue = null;
            string msg = ExecStore(conn, transac, storeName, htParams, QueryTypeGetDataTable, false, null, null, out outValue);
            if (msg.Length > 0) return msg;

            if (outValue == null) return "Error: outValue is null @ExecStore";
            if (outValue.Count == 0) return "Error: outValue has no value @ExecStore";

            dt = outValue[0] as DataTable; // cast về DataTable. Trả về null nếu không cast được

            return msg;
        }
        #region One output: type string
        /// <summary>
        /// ExecStore and return one output with type of string
        /// </summary>
        /// <param name="storeName"></param>
        /// <param name="v"></param>
        /// <returns></returns>
        static public string ExecStore(string storeName, out string v)
        {
            return ExecStore(ConnectionString, storeName, new { }, null, out v);
        }
        static public string ExecStore<T>(string storeName, T parameters, out string v) where T : class
        {
            return ExecStore(ConnectionString, storeName, parameters, null, out v);
        }
        static public string ExecStore<T>(string strConnect, string storeName, T parameters, out string v) where T : class
        {
            return ExecStore(strConnect, storeName, parameters, null, out v);
        }
        #endregion

        public delegate void HandleCallbackFunc(IAsyncResult result);
        static private string ExecStore(DbConnection conn, DbTransaction transac, string storeName, Hashtable htParams, int queryType, bool isAsync, HandleCallbackFunc HandleCallback, List<string> outVarNames, out List<object> outValues)
        {
            outValues = null;

            if (conn == null) return "Error: conn is null @ExecStore";

            bool isSql = conn is SqlConnection;

            string msg = "";

            DbCommand cmdToExecute;
            cmdToExecute = new SqlCommand(storeName, conn as SqlConnection);

            if (transac != null) cmdToExecute.Transaction = transac;

            cmdToExecute.CommandType = CommandType.StoredProcedure;

            string sParam = "";
            if (htParams != null)
            {
                foreach (DictionaryEntry p in htParams)
                {
                    string value = "";
                    DbParameter sp = null;

                    if (p.Value == null)
                    {
                        sp = new SqlParameter(p.Key.ToString(), DBNull.Value);
                        value = "null";
                    }
                    else if (p.Value.GetType().IsArray)
                    {
                        sp = new SqlParameter(p.Key.ToString(), SqlDbType.Binary);
                        sp.Value = p.Value;
                        value = "Binary Type";
                    }
                    else
                    {
                        sp = new SqlParameter(p.Key.ToString(), p.Value);
                        if (p.Value.GetType() == typeof(DateTime))
                        {
                            if ((DateTime)p.Value == DateTime.MinValue)
                            {
                                sp = new SqlParameter(p.Key.ToString(), DBNull.Value);
                                value = "null";
                            }
                            else
                                value = "'" + DateTime.Parse(p.Value.ToString()).ToString("yyyy-MM-dd hh:mm:ss") + "'";
                        }
                        else if (p.Value.ToString() == "") value = "''";
                        else value = p.Value.ToString();
                    }

                    cmdToExecute.Parameters.Add(sp);

                    sParam += p.Key.ToString() + " = " + value + ",";
                }
            }

            List<DbParameter> spOuts = null;
            bool isOutRowsAffected = false;
            if (outVarNames != null)
            {
                if (outVarNames.Count == 1 && outVarNames[0].ToLower() == "rowsaffected") isOutRowsAffected = true;
                else
                {
                    spOuts = new List<DbParameter>();
                    foreach (string outVarName in outVarNames)
                    {
                        DbParameter spOut = null;
                        if (isSql) spOut = new SqlParameter(outVarName, DBNull.Value);

                        spOut.Direction = ParameterDirection.Output;
                        spOut.Size = 1000;
                        cmdToExecute.Parameters.Add(spOut);

                        spOuts.Add(spOut);
                    }
                }
            }

            int rowsAffected = -1;
            try
            {
                if (conn.State != ConnectionState.Open) conn.Open();
                switch (queryType)
                {
                    case QueryTypeNoOutput:
                        if (isAsync)
                        {
                            if (HandleCallback == null) HandleCallback = HandleCallback_Default;
                            AsyncCallback callback = new AsyncCallback(HandleCallback);

                            ((SqlCommand)cmdToExecute).BeginExecuteNonQuery(callback, cmdToExecute);
                        }
                        else rowsAffected = cmdToExecute.ExecuteNonQuery();
                        break;
                    case QueryTypeWithOutputs:
                        if (isOutRowsAffected) rowsAffected = cmdToExecute.ExecuteNonQuery();
                        else
                        {
                            outValues = new List<object>();

                            if (outVarNames != null)
                            {
                                rowsAffected = cmdToExecute.ExecuteNonQuery();

                                foreach (var spOut in spOuts) outValues.Add(spOut.Value);
                            }
                            else outValues.Add(cmdToExecute.ExecuteScalar());
                        }
                        break;
                    case QueryTypeGetDataTable:
                        using (var ds = new DataSet())
                        {
                            DbDataAdapter dad;
                            dad = new SqlDataAdapter((SqlCommand)cmdToExecute);

                            rowsAffected = dad.Fill(ds);
                            outValues = new List<object>();
                            outValues.Add(ds.Tables[0]);
                            dad.Dispose();
                        }
                        break;
                    case QueryTypeGetDataTableAndOutputs:
                        outValues = new List<object>();
                        if (isOutRowsAffected) rowsAffected = cmdToExecute.ExecuteNonQuery();
                        else
                        {
                            if (outVarNames != null)
                            {
                                rowsAffected = cmdToExecute.ExecuteNonQuery();

                                foreach (var spOut in spOuts) outValues.Add(spOut.Value);
                            }
                            else outValues.Add(cmdToExecute.ExecuteScalar());
                        }

                        using (var ds = new DataSet())
                        {
                            DbDataAdapter dad;
                            dad = new SqlDataAdapter((SqlCommand)cmdToExecute);

                            rowsAffected = dad.Fill(ds);
                            outValues.Add(ds.Tables[0]);
                            dad.Dispose();
                        }
                        break;
                    default: msg = "Error: QueryType is unknown @ExecStore"; break;
                }
            }
            catch (Exception ex)
            {
                msg = "StoreName EXEC " + storeName + " " + sParam + " error: " + ex.ToString();
                if (transac == null && conn != null && conn.State != ConnectionState.Closed) conn.Close();
            }
            finally
            {
                if (!isAsync) // Nếu không phải async thì close SQL connection. Nếu là async thì connection sẽ được close ở hàm callback async.      
                    if (transac == null && conn != null && conn.State != ConnectionState.Closed) conn.Close();
            }
            cmdToExecute?.Dispose();

            if (isOutRowsAffected)
            {
                outValues = new List<object>();
                outValues.Add(rowsAffected);
            }

            return msg;
        }

        static private void HandleCallback_Default(IAsyncResult result)
        {
            DbConnection conn = null;
            string sParam = "";
            try
            {
                bool _IsSQLServer = true;
                DbCommand cmd = result.AsyncState as SqlCommand;

                conn = cmd.Connection;

                sParam = cmd.CommandText + " => ";
                foreach (SqlParameter pa in cmd.Parameters) sParam += "[" + pa.ParameterName + " = " + pa.Value + "]";

                int rowCount;
                if (_IsSQLServer) rowCount = ((SqlCommand)result.AsyncState).EndExecuteNonQuery(result);
            }
            catch (Exception ex)
            {
                Log.WriteErrorLog(new DBM(), sParam + " lỗi: " + ex.ToString());
            }
            finally
            {
                if (conn != null && conn.State != ConnectionState.Closed)
                {
                    conn.Close();
                    conn.Dispose();
                }
            }
        }

        #region Hàm nguyên tố tĩnh: SqlBulkCopy
        /// <summary>
        /// Ví dụ sử dụng:
        /// 
        /// msg = GetInvoiceDetailsDataTable(ChangeTypeID, out DataTable dtInvoiceDetails);
        /// if (msg.Length > 0) return msg;
        /// 
        /// msg = DBM.BulkCopy(dbm, dtInvoiceDetails, "dbo.InvoiceDetails");
        /// if (msg.Length > 0) return msg;
        /// </summary>
        /// <param name="dt">Dảng dữ liệu DataTable</param>
        /// <param name="DestinationTableName">Tên bảng cần insert trong Database</param>
        /// <returns></returns>
        static public string BulkCopy(DataTable dt, string DestinationTableName)
        {
            if (string.IsNullOrWhiteSpace(ConnectionString)) return "Error: Connection string is null or empty @BulkCopy";
            using (DBM dbm = new DBM())
            {
                dbm.conn.Open();
                return BulkCopy(dbm, dt, DestinationTableName);
            }
        }
        static public string BulkCopy(string strConnect, DataTable dt, string DestinationTableName)
        {
            if (string.IsNullOrWhiteSpace(strConnect)) return "Error: Connection string is null or empty @BulkCopy";

            using (DBM dbm = new DBM(GetDbConnection(strConnect)))
            {
                dbm.conn.Open();
                return BulkCopy(dbm, dt, DestinationTableName);
            }
        }
        static public string BulkCopy(DBM dbm, DataTable dt, string DestinationTableName)
        {
            string msg = "";
            if (dt == null || dt.Rows.Count == 0) return "";
            if (dbm.conn is SqlConnection) msg = BulkCopy_SqlServer(dbm, dt, DestinationTableName);
            else return "Error: dbm.conn is not SqlConnection, MySqlConnection";

            return msg;
        }

        static public string ZBulkCopy(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            return BulkCopy(dbm, dt, DestinationTableName, batchSize);
        }
        static public string ZBulkMerge(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            return BulkMerge(dbm, dt, DestinationTableName, batchSize);
        }
        static public string ZBulkDelete(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            return BulkDelete(dbm, dt, DestinationTableName, batchSize);
        }
        static public string BulkMerge(DataTable dt, string DestinationTableName)
        {
            if (string.IsNullOrWhiteSpace(ConnectionString)) return "Error: Connection string is null or empty @BulkCopy";
            using (DBM dbm = new DBM())
            {
                dbm.conn.Open();
                return BulkMerge(dbm, dt, DestinationTableName);
            }
        }

        static public string BulkDelete(DataTable dt, string DestinationTableName)
        {
            if (string.IsNullOrWhiteSpace(ConnectionString)) return "Error: Connection string is null or empty @BulkDelete";
            using (DBM dbm = new DBM())
            {
                dbm.conn.Open();
                return ZBulkDelete(dbm, dt, DestinationTableName);
            }
        }
        static public string BulkMerge(string strConnect, DataTable dt, string DestinationTableName)
        {
            if (string.IsNullOrWhiteSpace(strConnect)) return "Error: Connection string is null or empty @BulkCopy";

            using (DBM dbm = new DBM(GetDbConnection(strConnect)))
            {
                dbm.conn.Open();
                return BulkMerge(dbm, dt, DestinationTableName);
            }
        }

        static public string BulkMerge(DBM dbm, DataTable dt, string DestinationTableName)
        {
            string msg = "";
            msg = BulkMerge(dbm, dt, DestinationTableName, 0);
            return msg;
        }
        static private string BulkCopy_SqlServer(DBM dbm, DataTable dt, string DestinationTableName)
        {
            SqlBulkCopy bulkCopy = null;
            try
            {
                if (dbm.transac == null) bulkCopy = new SqlBulkCopy(dbm.conn as SqlConnection);
                else bulkCopy = new SqlBulkCopy(dbm.conn as SqlConnection, SqlBulkCopyOptions.KeepIdentity, dbm.transac as SqlTransaction);
                foreach (DataColumn dcPrepped in dt.Columns)
                {
                    bulkCopy.ColumnMappings.Add(dcPrepped.ColumnName, dcPrepped.ColumnName);
                }
                bulkCopy.DestinationTableName = DestinationTableName;

                bulkCopy.WriteToServer(dt);
            }
            catch (Exception ex)
            {
                return ex.Message + $" Stacktrace: {ex.StackTrace}";
            }
            finally
            {
                if (bulkCopy != null) bulkCopy.Close();
                bulkCopy = null;
            }

            return "";
        }
        static private string BulkCopy(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            try
            {
                if (dt == null || dt.Rows.Count == 0) return "";
                if (dbm.conn.State != ConnectionState.Open) dbm.conn.Open();

                using (var bulk = new BulkOperation(dbm.conn))
                {
                    bulk.DestinationTableName = DestinationTableName;
                    if (dbm.transac != null) bulk.Transaction = dbm.transac;
                    if (batchSize > 0)
                    {
                        bulk.BatchSize = batchSize;
                        bulk.BatchTimeout = 180;
                        bulk.BatchDelayInterval = 180;
                    }
                    bulk.BulkInsert(dt);
                }
            }
            catch (Exception ex)
            {
                return ex.Message + $" Stacktrace: {ex.StackTrace}";
            }

            return "";
        }
        static private string BulkDelete(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            if (dt == null || dt.Rows.Count == 0) return "";
            try
            {
                if (dbm.conn.State != ConnectionState.Open) dbm.conn.Open();
                using (var bulk = new BulkOperation(dbm.conn))
                {
                    // easy to use
                    bulk.DestinationTableName = DestinationTableName;
                    if (dbm.transac != null) bulk.Transaction = dbm.transac;
                    if (batchSize > 0)
                    {
                        bulk.BatchSize = batchSize;
                        bulk.BatchTimeout = 180;
                        bulk.BatchDelayInterval = 180;
                    }
                    bulk.BulkDelete(dt);
                }
            }
            catch (Exception ex)
            {
                return ex.Message + $" Stacktrace: {ex.StackTrace}";
            }
            return "";
        }
        static private string BulkMerge(DBM dbm, DataTable dt, string DestinationTableName, int batchSize = 0)
        {
            BulkOperation bulk = null;
            if (dt == null || dt.Rows.Count == 0) return "";
            try
            {
                if (dbm.conn.State != ConnectionState.Open) dbm.conn.Open();
                bulk = new BulkOperation(dbm.conn);
                if (dbm.transac != null) bulk.Transaction = dbm.transac;
                bulk.DestinationTableName = DestinationTableName;
                if (batchSize > 0)
                {
                    bulk.BatchSize = batchSize;
                    bulk.BatchTimeout = 180;
                    bulk.BatchDelayInterval = 180;
                }
                bulk.BulkMerge(dt);
            }
            catch (Exception ex)
            {
                return ex.Message + $" Stacktrace: {ex.StackTrace}";
            }
            finally
            {
                if (bulk != null) bulk.Dispose();
            }

            return "";
        }

        public void Dispose()
        {
            GC.SuppressFinalize(this);
            CloseConnection();
            conn?.Dispose();
        }
        #endregion

    }
}
