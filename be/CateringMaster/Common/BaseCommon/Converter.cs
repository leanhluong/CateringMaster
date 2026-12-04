using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Globalization;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Runtime.Serialization.Formatters.Binary;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Xml.Serialization;
using System.Xml;

namespace CommonLBR.BaseCommon
{
    public static class Converter
    {
        static public string ObjectToJson(object obj, out string value)
        {
            value = "";
            try
            {
                value = JsonConvert.SerializeObject(obj);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }
            return "";
        }
        static public string ToJson(this object obj)
        {
            var msg = ObjectToJson(obj, out string value);
            if (msg.Length > 0) value = $"ToJson Error {msg}";

            return value;
        }
        static public string JsonToObject<T>(object data, out T obj) where T : class
        {
            obj = null;

            try
            {
                obj = JsonConvert.DeserializeObject<T>(Convert.ToString(data));
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }
        static public string JsonToObject(object data, Type type, out object obj)
        {
            obj = null;

            try
            {
                obj = JsonConvert.DeserializeObject(Convert.ToString(data), type);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }
        public static string FileToByte(string filePhysical, out byte[] byteArray)
        {
            byteArray = null;
            try
            {
                if (!File.Exists(filePhysical)) return $"Không tồn tại file. filePhysical = {filePhysical}";

                using (MemoryStream memoryStream = new MemoryStream(File.ReadAllBytes(filePhysical)))
                {
                    byteArray = memoryStream.ToArray();
                    memoryStream.Close();
                }

                return "";
            }
            catch (Exception ex)
            {
                return ex.ToString().ToMNFMessage($"FileToByte -> ");
            }
        }

        public class Utf8StringWriter : StringWriter
        {
            public override Encoding Encoding { get { return Encoding.UTF8; } }
        }
        public static string ObjectToXML(Object obj, out string xml)
        {
            return ObjectToXML(obj, "", "", out xml);
        }
        public static string ObjectToXML(Object obj, string prefixXML, string namespaceXML, out string xml)
        {
            return ObjectToXML(obj, new List<string> { prefixXML }, new List<string> { namespaceXML }, out xml);
        }
        public static string ObjectToXML(Object obj, List<string> prefixXML, List<string> namespaceXML, out string xml)
        {
            string msg = "";
            xml = "";
            try
            {
                using (var sw = new Utf8StringWriter())
                {
                    using (var xw = XmlWriter.Create(sw, new XmlWriterSettings { Indent = true }))
                    {
                        xw.WriteStartDocument(true); // that bool parameter is called "standalone"
                        var namespaces = new XmlSerializerNamespaces();
                        for (int i = 0; i < prefixXML.Count; i++)
                            namespaces.Add(prefixXML[i], namespaceXML[i]);

                        var xmlSerializer = new XmlSerializer(obj.GetType());
                        xmlSerializer.Serialize(xw, obj, namespaces);

                        xml = sw.ToString();
                    }
                }
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }

            return msg;
        }
        public static string XMLToObject<T>(String xml, out T obj)
        {
            string msg = "";
            obj = default(T);

            try
            {
                using (TextReader reader = new StringReader(xml))
                {
                    obj = (T)new XmlSerializer(typeof(T)).Deserialize(reader);
                }
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }

            return msg;
        }

        public static string ObjectToString<T>(T objectData, out string value) where T : class
        {
            return ObjectToString<T>(false, objectData, out value);
        }
        /// <summary>
        /// Convert object to string. String trong định dạng XML hoặc Json
        /// </summary>
        /// <param name="isXML">true: string trả về trong định dạng XML; false: string trả về trong định dạng Json</param>
        /// <param name="objectData"></param>
        /// <param name="value"></param>
        /// <returns>string khác rỗng là lỗi</returns>
        public static string ObjectToString<T>(bool isXML, T objectData, out string value) where T : class
        {
            string msg = "";

            value = null;
            if (isXML) msg = ObjectToXML(objectData, out value);
            else msg = ObjectToJson(objectData, out value);

            return msg;
        }
        public static string StringToObject<T>(string stringData, out T obj) where T : class
        {
            return StringToObject<T>(false, stringData, out obj);
        }
        /// <summary>
        /// Convert string to object. String trong định dạng XML hoặc Json
        /// </summary>
        /// <param name="isXML">true: string trong định dạng XML; false: string trong định dạng Json</param>
        /// <param name="stringData"></param>
        /// <param name="obj"></param>
        /// <returns>string khác rỗng là lỗi</returns>
        public static string StringToObject<T>(bool isXML, string stringData, out T obj) where T : class
        {
            string msg = "";

            obj = null;
            if (isXML) msg = XMLToObject(stringData, out obj);
            else msg = JsonToObject(stringData, out obj);

            return msg;
        }

        /// <summary>
        /// Serialize và chuyển sang Base64 1 object bất kỳ (object cần có thuộc tính Serializable)
        /// </summary>
        /// <param name="obj">object cần chuyển sang Base64</param>
        /// <param name="value"></param>
        /// <returns></returns>
        public static string ObjectToBase64String(object obj, out string value)
        {
            string msg = "";
            value = null;

            if (obj == null) return "Error: Object is null @ObjectToBase64String";

            try
            {
                value = ObjectToBase64String(obj);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }
        public static string ObjectToBase64String(object obj)
        {
            if (obj is byte[]) return Convert.ToBase64String((byte[])obj);

            return Convert.ToBase64String(ObjectToBytes(obj));
        }
        public static byte[] ObjectToBytes(object obj)
        {
            if (obj == null) return null;

            BinaryFormatter bf = new BinaryFormatter();
            using (MemoryStream ms = new MemoryStream())
            {
                bf.Serialize(ms, obj);
                return ms.ToArray();
            }
        }

        /// <summary>
        /// Deserialize từ Base64 về object 
        /// </summary>
        /// <param name="base64">Chuỗi cần chuyển về object</param>
        /// <param name="value"></param>
        /// <returns></returns>
        public static string Base64StringToObject(string base64, out object value)
        {
            string msg = "";
            value = null;

            try
            {
                value = Base64StringToObject(base64);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }
        public static object Base64StringToObject(string base64)
        {
            byte[] bytes = Convert.FromBase64String(base64);
            return BytesToObject(bytes);
        }

        public static string Base64Decode(string base64, out string value)
        {
            value = null;
            try
            {
                var base64EncodedBytes = System.Convert.FromBase64String(base64);
                value = Encoding.UTF8.GetString(base64EncodedBytes);
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public static object BytesToObject(byte[] bytes)
        {
            BinaryFormatter bf = new BinaryFormatter();
            using (MemoryStream memStream = new MemoryStream())
            {
                memStream.Write(bytes, 0, bytes.Length);
                memStream.Seek(0, SeekOrigin.Begin);
                object obj = bf.Deserialize(memStream);
                return obj;
            }
        }

        public static string Base64StringToBytes(string base64, out byte[] value)
        {
            string msg = "";
            value = null;

            try
            {
                value = Convert.FromBase64String(base64);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }
        public static string Base64StringToFile(string base64Content, string filePath)
        {
            string msg = "";
            try
            {
                byte[] content = Convert.FromBase64String(base64Content);
                File.WriteAllBytes(filePath, content);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }

        public static string GetBytes(string data, out byte[] bytes)
        {
            string msg = "";
            bytes = null;

            try
            {
                bytes = Encoding.UTF8.GetBytes(data);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }

            return msg;
        }
        public static string GetString(byte[] bytes, out string data)
        {
            string msg = "";
            data = null;

            try
            {
                data = Encoding.UTF8.GetString(bytes);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }

            return msg;
        }

        static public string StringToMD5(string s, out string value)
        {
            string msg = "";
            value = null;
            try
            {
                byte[] bytes = Encoding.ASCII.GetBytes(s);
                msg = BytesToMD5(bytes, out value);
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }
        static public string BytesToMD5(byte[] bytes, out string value)
        {
            string msg = "";
            value = null;
            try
            {
                MD5 md5 = MD5.Create();
                byte[] hash = md5.ComputeHash(bytes);

                // step 2, convert byte array to hex string
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < hash.Length; i++)
                {
                    sb.Append(hash[i].ToString("X2"));
                }
                value = sb.ToString();
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }

        static public string StringToGuid(string guid, out Guid value)
        {
            string msg = ObjectToGuid(guid, out value);
            if (msg.Length > 0)
                Log.WriteErrorLog($"{msg}. Called from: {(new System.Diagnostics.StackTrace()).GetFrame(1).GetMethod().Name}. File {(new System.Diagnostics.StackTrace()).GetFrame(1).GetFileName()}. Line {(new System.Diagnostics.StackTrace()).GetFrame(1).GetFileLineNumber()}");
            return msg;
        }
        static public string ObjectToGuid(object guid, out Guid value)
        {
            value = Guid.Empty;
            try
            {
                bool isValid = Guid.TryParse(guid.ToString(), out value);
                return isValid == true ? "" : ("Object value is not a valid Guid: " + guid.ToString());
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

        }

        static public Guid ToGuid(this object obj, Guid defaultValue)
        {
            try
            {
                return Guid.Parse(obj.ToString());
            }
            catch
            {
                return defaultValue;
            }
        }

        static public string StringToNumber(string s, out long value)
        {
            value = 0;
            try
            {
                value = long.Parse(s);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }

        static public string StringToNumber(string s, out decimal value)
        {
            value = 0;
            try
            {
                value = decimal.Parse(s);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }

        static public long ToLong(this object obj, long defaultvalue)
        {
            try
            {
                return Convert.ToInt64(obj);
            }
            catch
            {
                return defaultvalue;
            }
        }

        static public long ToLong(this Newtonsoft.Json.Linq.JValue obj, long defaultvalue)
        {
            try
            {
                return Convert.ToInt64(obj);
            }
            catch
            {
                return defaultvalue;
            }
        }
        static public string StringToDouble(string s, out double value)
        {
            value = 0;
            try
            {
                value = double.Parse(s);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }
        /// <summary>
        /// Convert 1 object to double
        /// Example: 
        /// var ciVN = new CultureInfo("vi-VN");
        /// var val = aString.ToDouble(defaultvalue, ciVN);
        /// 
        /// or: var val = aString.ToDouble(defaultvalue);
        /// </summary>
        /// <param name="obj"></param>
        /// <param name="defaultvalue"></param>
        /// <param name="formatProvider"></param>
        /// <returns></returns>
        static public double ToDouble(this object obj, double defaultvalue, IFormatProvider formatProvider = null)
        {
            try
            {
                if (formatProvider == null) return Convert.ToDouble(obj);
                else return Convert.ToDouble(obj, formatProvider);
            }
            catch
            {
                return defaultvalue;
            }
        }

        static public string StringToNumber(string s, out int value)
        {
            value = 0;
            try
            {
                value = int.Parse(s);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }
        static public int ToNumber(this object obj, int defaultvalue)
        {
            try
            {
                return Convert.ToInt32(obj);
            }
            catch
            {
                return defaultvalue;
            }
        }

        /// <summary>
        /// Đảo ngược thứ tự các chữ cái của string
        /// </summary>
        /// <param name="value"></param>
        /// <returns></returns>
        static public string ReveserString(this string value)
        {
            if (string.IsNullOrEmpty(value)) return "";
            char[] charArray = value.ToCharArray();
            Array.Reverse(charArray);
            return new string(charArray);
        }
        static public string StringToDatetime(string s, out double value)
        {
            value = 0;
            try
            {
                value = double.Parse(s);
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }
        static public string StringToDatetime(string s, out DateTime value)
        {
            return StringToDatetime(s, null, out value);
        }

        static public string StringToDatetime(string s, string cultureInfo, out DateTime value)
        {
            value = DateTime.MinValue;
            try
            {
                if (cultureInfo != null) value = DateTime.Parse(s, new CultureInfo(cultureInfo, true));
                else value = DateTime.Parse(s);

            }
            catch (Exception ex)
            {
                return ex.ToString();
            }

            return "";
        }

        /// <summary>
        /// Convert Datetime to string. Theo định dạng DD/MM/YYYY
        /// </summary>
        /// <param name="obj"></param>
        /// <param name="defaultvalue"></param>
        /// <returns></returns>
        static public string ToStringDDMMYYYY(this DateTime obj, string defaultvalue)
        {
            return obj.ToStringCustomFormat("dd/MM/yyyy", defaultvalue);
        }

        /// <summary>
        /// Convert Datetime to string. Theo định dạng DD/MM/YYYY 23:59:59
        /// </summary>
        /// <param name="obj"></param>
        /// <param name="defaultvalue"></param>
        /// <returns></returns>
        static public string ToStringDDMMYYYY24H(this DateTime obj, string defaultvalue)
        {
            return obj.ToStringCustomFormat("dd/MM/yyyy HH:mm:ss", defaultvalue);
        }

        /// <summary>
        /// Convert Datetime to string. Theo định dạng truyền vào. Ex: dd-MM-yyyy, d/M/yy ...
        /// </summary>
        /// <param name="obj"></param>
        /// <param name="format"></param>
        /// <param name="defaultvalue"></param>
        /// <returns></returns>
        static public string ToStringCustomFormat(this DateTime obj, string format, string defaultvalue)
        {
            try
            {
                return obj == null ? defaultvalue : obj.ToString(format);
            }
            catch (Exception)
            {
                return defaultvalue;
            }
        }

        static public string ToString(object obj, string defaultvalue)
        {
            try
            {
                return Convert.ToString(obj);
            }
            catch
            {
                return defaultvalue;
            }
        }
        static public bool ToBoolean(this object obj, bool defaultvalue)
        {
            try
            {
                return Convert.ToBoolean(obj);
            }
            catch
            {
                return defaultvalue;
            }
        }

        /// <summary>
        /// Convert 1 DataTable to 1 list of objects
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="table"></param>
        /// <param name="list"></param>
        /// <returns></returns>
        public static string DataTableToList<T>(DataTable table, out List<T> list)
        {
            list = null;
            if (table == null) return "Error: table is null @DataTableToList";

            list = new List<T>();

            string msg = "";
            foreach (DataRow row in table.Rows)
            {
                T item = default(T);
                msg = RowToObject<T>(row, out item);
                if (msg.Length == 0 && item == null) msg = "Error: item is null @DataTableToList";

                if (msg.Length > 0)
                {
                    list.Clear();
                    list = null;
                    return msg;
                }

                list.Add(item);
            }

            return msg;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="row"></param>
        /// <param name="value"></param>
        /// <returns></returns>
        private static string RowToObject<T>(DataRow row, out T value)
        {
            value = default(T);

            if (row == null) return "Error: row is null @RowToObject";

            string columnName = "";
            try
            {
                Type type = typeof(T);
                if (type != typeof(string)) value = Activator.CreateInstance<T>();

                foreach (DataColumn column in row.Table.Columns)
                {
                    string msg;
                    columnName = column.ColumnName;
                    PropertyInfo prop = type.GetProperty(columnName, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                    if (prop == null)
                    {
                        if (type.Name == "Object" || type.Name == "String")
                        {
                            value = (T)Convert.ChangeType(row[columnName].ObjToString(), typeof(T));
                            return ""; // Chỉ lấy giá trị đầu tiên ở cột đầu tiên
                        }
                        else continue;
                    }

                    object cell = row[columnName];
                    Type typeColumn = column.GetType();
                    if (prop.PropertyType.IsGenericType && prop.PropertyType.GetGenericTypeDefinition() == typeof(Nullable<>))
                    {
                        Type typeCell = prop.PropertyType.GetGenericArguments()[0];
                        if (typeCell != null && typeCell == typeof(Boolean))
                        {
                            msg = GetValue(prop.PropertyType, cell, out object outValue);
                            if (msg.Length > 0) return $"Convert value trường {columnName} lỗi: " + msg;

                            cell = string.Format("{0}", outValue) != "0";
                        }

                        if (typeCell != null && typeCell == typeof(Byte))
                        {
                            msg = GetValue(prop.PropertyType, cell, out object outValue);
                            if (msg.Length > 0) return $"Convert value trường {columnName} lỗi: " + msg;
                            cell = null;
                            if (outValue != DBNull.Value) cell = Convert.ToByte(outValue);
                        }
                    }

                    if (cell != DBNull.Value)
                    {
                        msg = GetValue(prop.PropertyType, cell, out object outValue);
                        if (msg.Length > 0) return $"Convert value trường {columnName} lỗi: " + msg;

                        prop.SetValue(value, outValue, null);
                    }
                }
            }
            catch (Exception ex)
            {
                return ex.ToString() + " @" + columnName;
            }
            return "";
        }

        private static string GetValue(Type type, object value, out object outValue)
        {
            outValue = null;
            switch (Type.GetTypeCode(type))
            {
                case TypeCode.Int32:
                    {
                        if (value == null || string.IsNullOrWhiteSpace(value.ToString())) { int.TryParse(value.ToString(), out int val); outValue = val; }
                        else if (bool.TryParse(value.ToString(), out bool valb)) { int.TryParse(valb.ToString(), out int val); outValue = val; }
                        else if (!int.TryParse(value.ToString(), out int val)) return value + " không phải là số nguyên";
                        else outValue = val;
                        break;
                    }
                case TypeCode.UInt64:
                case TypeCode.Int64:
                    {
                        long.TryParse(value.ToString(), out long val);
                        outValue = val;
                        break;
                    }
                case TypeCode.String:
                    outValue = value.ToString();
                    break;

                case TypeCode.Boolean:
                    {
                        if (!bool.TryParse(value.ToString(), out bool val))
                        {
                            if (value.ToString() == "1") outValue = true;
                            else if (value.ToString() == "0") outValue = false;
                            else return value + " không phải là kiểu Boolean";
                        }
                        else outValue = val;
                        break;
                    }
                case TypeCode.Object:
                    {
                        if (value != null && (type == typeof(Guid) || type == typeof(Guid?)))
                        {
                            if (!Guid.TryParse(value.ToString(), out Guid val)) return value + " không phải là kiểu Guid";
                            else Guid.TryParse(value.ToString(), out val);
                            outValue = val;
                        }
                        else outValue = value;
                        break;
                    }
                case TypeCode.DateTime:
                    {
                        if (value == null) break;
                        if (value.GetType() == typeof(DateTime))
                            outValue = (DateTime)value;
                        else if (DateTime.TryParseExact(value.ToString(), "dd/MM/yyyy HH:mm:ss", CultureInfo.InvariantCulture,
                            DateTimeStyles.None, out DateTime oValue))
                            outValue = oValue;
                        else if (DateTime.TryParse(value.ToString(), out oValue))
                            outValue = oValue;
                        else outValue = value;
                        break;
                    }
                default:
                    outValue = value;
                    break;
            }

            return "";
        }

        public static DataTable ToDataTable<T>(this IList<T> list, DataTable defaultvalue = null)
        {
            string msg = ListToDataTable(list, out DataTable dt);
            if (msg.Length > 0) return defaultvalue;
            return dt;

        }

        public static string ObjectToDataTable<T>(T obj, out DataTable dt)
        {
            dt = null;
            try
            {
                PropertyDescriptorCollection props = TypeDescriptor.GetProperties(typeof(T));
                dt = new DataTable();
                for (int i = 0; i < props.Count; i++) dt.Columns.Add(
                    new DataColumn
                    {
                        AllowDBNull = true,
                        ColumnName = props[i].Name,
                        DataType = Nullable.GetUnderlyingType(props[i].PropertyType) ?? props[i].PropertyType
                    }
                    );

                object[] values = new object[props.Count];
                for (int i = 0; i < values.Length; i++)
                    if (props[i].GetValue(obj) != null) values[i] = props[i].GetValue(obj);

                dt.Rows.Add(values);

                return "";
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }
        }

        public static string ListToDataTable<T>(IList<T> list, out DataTable dt)
        {
            dt = null;
            try
            {
                PropertyDescriptorCollection props = TypeDescriptor.GetProperties(typeof(T));
                dt = new DataTable();
                for (int i = 0; i < props.Count; i++) dt.Columns.Add(
                    new DataColumn
                    {
                        AllowDBNull = true,
                        ColumnName = props[i].Name,
                        DataType = Nullable.GetUnderlyingType(props[i].PropertyType) ?? props[i].PropertyType
                    }
                    );

                object[] values = new object[props.Count];
                foreach (T item in list)
                {
                    for (int i = 0; i < values.Length; i++)
                        if (props[i].GetValue(item) != null) values[i] = props[i].GetValue(item);

                    dt.Rows.Add(values);
                }
                return "";
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }
        }
        public static Dictionary<string, List<object>> ListToDictionary<T>(List<T> listData)
        {
            Dictionary<string, List<object>> datas = new Dictionary<string, List<object>>();

            // Kiểm tra xem danh sách có phần tử hay không
            if (listData.Count > 0)
            {
                // Lấy danh sách các thuộc tính của đối tượng đầu tiên trong listData
                var properties = typeof(T).GetProperties();

                // Tạo các cột dữ liệu trong từ điển datas
                foreach (var prop in properties)
                {
                    datas[prop.Name] = new List<object>();
                }

                // Đổ dữ liệu cho từng cột
                foreach (var item in listData)
                {
                    foreach (var prop in properties)
                    {
                        // Kiểm tra nếu thuộc tính là kiểu DateTime
                        if (prop.PropertyType == typeof(DateTime) || prop.PropertyType == typeof(DateTime?))
                        {
                            // Chuyển đổi giá trị DateTime thành chuỗi có định dạng mong muốn
                            datas[prop.Name].Add(prop.GetValue(item) != null ? ((DateTime)prop.GetValue(item)).ToString("dd/MM/yyyy", CultureInfo.InvariantCulture) : "");
                        }
                        else
                        {
                            // Thêm giá trị của thuộc tính vào danh sách
                            datas[prop.Name].Add(prop.GetValue(item));
                        }
                    }
                }
            }

            return datas;
        }
        public static void CopyTo(Stream src, Stream dest)
        {
            byte[] bytes = new byte[4096];

            int cnt;
            while ((cnt = src.Read(bytes, 0, bytes.Length)) != 0) dest.Write(bytes, 0, cnt);
        }

        /// <summary>
        /// Chuyển string từ tiếng việt có dấu thành không dấu
        /// </summary>
        /// <param name="input">The input.</param>
        /// <param name="type">0 thì binh thuong, 1 tolower, 2 To upper </param>
        /// <returns></returns>
        public static string StringRemoveMarkVietnamese(this string input, int type = 0)
        {
            Regex regex = new Regex("\\p{IsCombiningDiacriticalMarks}+");
            string temp = input.Normalize(NormalizationForm.FormD);
            var result = regex.Replace(temp, String.Empty).Replace('\u0111', 'd').Replace('\u0110', 'D');
            if (type == 1) return result.ToLower();
            else if (type == 2) return result.ToUpper();
            else return result;
        }
        public static string StringRemoveMarkVietnameseToLower(this string input)
        {
            return StringRemoveMarkVietnamese(input, type: 1);
        }
        public static string StringRemoveMarkVietnameseToUpper(this string input)
        {
            return StringRemoveMarkVietnamese(input, type: 2);
        }
    }
}
