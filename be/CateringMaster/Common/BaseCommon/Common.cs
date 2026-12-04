using Microsoft.VisualBasic;
using System.Collections.Generic;
using System.Configuration;
using System.Data;
using System.Globalization;
using System.Linq.Expressions;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Text.RegularExpressions;
using System.Xml.Serialization;
using System.Xml;
using OfficeOpenXml;

namespace CommonLBR.BaseCommon
{
    /// <summary>
    /// All common function
    /// </summary>
    static public class Common
    {
        const int defaultWidth = 800;

        static public bool IsDebugging = false;

        static public List<T> Paging<T>(List<T> lst, int PageSize, int CurrentPage)
        {
            if (lst == null) return new List<T>();

            if (PageSize == 0 || PageSize > lst.Count()) return lst;
            else return lst.Skip((CurrentPage - 1) * PageSize).Take(PageSize).ToList();
        }

        static public string Paging<T, TL>(string storeName, T parameters, out int Total, out List<TL> lt) where T : class where TL : class
        {
            lt = null; Total = 0;
            string text = DBM.GetList(storeName, parameters, new List<string> { "@Total" }, out List<Object> ltTotal, out lt);
            if (text.Length > 0)
            {
                return text;
            }
            Total = ltTotal[0].ToNumber(0);
            return "";
        }
        public static string RenderAsync<T>(string pathFile, T input)
        {
            string html = "";
            try
            {
                // Đọc file xml
                html = File.ReadAllText(pathFile);

                // Lấy ds thuộc tính của T
                var properties = typeof(T).GetProperties();
                foreach (var prop in properties)
                {
                    html = html.Replace($"@@{prop?.Name}", prop?.GetValue(input)?.ToString());
                }
            }
            catch (System.Exception ex)
            {
                Log.ProcessError(ex.Message);
            }
            return html;
        }
        public static string GeneratePassword()
        {
            const string lowerCaseChars = "abcdefghijklmnopqrstuvwxyz";
            const string upperCaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            const string digitChars = "0123456789";
            const string specialChars = "@$!%*?&";
            const string allChars = lowerCaseChars + upperCaseChars + digitChars + specialChars;

            var random = new Random();

            // Chọn ít nhất một ký tự từ mỗi nhóm
            var password = new char[8];
            password[0] = lowerCaseChars[random.Next(lowerCaseChars.Length)];
            password[1] = upperCaseChars[random.Next(upperCaseChars.Length)];
            password[2] = digitChars[random.Next(digitChars.Length)];
            password[3] = specialChars[random.Next(specialChars.Length)];

            // Điền các ký tự còn lại ngẫu nhiên từ tất cả các nhóm
            for (int i = 4; i < 8; i++)
            {
                password[i] = allChars[random.Next(allChars.Length)];
            }

            // Trộn các ký tự để đảm bảo không theo thứ tự cố định
            return new string(password.OrderBy(_ => random.Next()).ToArray());
        }
        /// <summary> Trả về setting trong app.config hay web.config
        /// </summary>
        /// <param name="key">Key</param>
        /// <param name="value"></param>
        /// <returns>Giá trị của Key trong app.config hoặc web.config. Trả về rỗng nếu không có Key hoặc lỗi</returns>
        static public string GetSetting(string key, out string value)
        {
            string msg = "";
            value = null;
            try
            {
                if (string.IsNullOrWhiteSpace(key)) return "key is null or empty @GetSetting";

                var appSettings = ConfigurationManager.AppSettings;
                if (appSettings == null) return "ConfigurationManager.AppSettings is null";

                var v = appSettings[key];
                if (v == null) return string.Format("ConfigurationManager.AppSettings[key] is null (key: {0})", key);

                value = appSettings[key].ToString();
            }
            catch (Exception ex)
            {
                msg = ex.ToString();
            }
            return msg;
        }

        static public string GetSettingWithDefault(string key, string defaultValue)
        {
            string value = null;
            string msg = GetSetting(key, out value);
            if (msg.Length > 0) value = defaultValue;

            return value;
        }

        static public string GetValue(this DataRow dr, string HeaderName, string defaultvalue = "")
        {
            var msg = GetValueFromDataRow(dr, HeaderName, out string value);
            if (msg.Length > 0) return defaultvalue;

            return value;
        }
        static public string GetValueFromDataRow(DataRow dr, string HeaderName, out string value)
        {
            value = null;
            try
            {
                value = dr[HeaderName].ToString();
            }
            catch (Exception ex)
            {
                return ex.ToString();
            }
            return "";
        }
        static public string GetMapping(this IDictionary<string, string> dic, string key, bool bToLower = true)
        {
            var newKey = bToLower ? key.ToLower() : key;
            return dic.ContainsKey(newKey) ? dic[newKey] : key;
        }

        static public bool HasPublicConstField(Type type, string field)
        {
            try
            {
                field = field.ToLower();

                FieldInfo[] fieldInfos = type.GetFields(BindingFlags.Public | BindingFlags.Static);
                foreach (var f in fieldInfos)
                    if (f != null && field == f.Name.ToLower()) return true;
            }
            catch
            {
                return false;
            }
            return false;
        }
        static public bool HasPublicConstValue(Type type, int value)
        {
            List<string> values = null;
            string msg = GetPublicConstValues(type, out values);
            if (msg.Length > 0) return false;

            return values.Contains(value.ToString());
        }
        static public string GetPublicConstValues(Type type, out List<string> values, bool getLowercase = false)
        {
            string msg = "";
            values = new List<string>();

            try
            {
                FieldInfo[] fieldInfos = type.GetFields(BindingFlags.Public | BindingFlags.Static);
                foreach (var f in fieldInfos)
                {
                    var v = f.GetValue(null);
                    if (getLowercase) values.Add(v.ToString().ToLower());
                    else values.Add(v.ToString());
                }
            }
            catch (Exception ex)
            {
                values.Clear();
                values = null;
                msg = ex.ToString();
            }
            return msg;
        }
        /// <summary>
        /// Copy value of same properties from List(obj1) to List(obj2)
        /// </summary>
        /// <typeparam name="T1"></typeparam>
        /// <typeparam name="T2"></typeparam>
        /// <param name="obj1"></param>
        /// <param name="obj2"></param>
        /// <param name="exceptProperties">Properties which are not copied</param>
        /// <returns></returns>
        static public string CopyObjectPropertyData<T1, T2>(List<T1> obj1, List<T2> obj2, string exceptProperties = null) where T1 : class
        {
            foreach (var o1 in obj1)
            {
                T2 o2 = Activator.CreateInstance<T2>();
                string msg = CopyObjectPropertyData<T1, T2>(o1, o2, null);
                if (msg.Length > 0) return msg;
                obj2.Add(o2);
            }
            return "";
        }
        /// <summary>
        /// Copy value of same properties from obj1 to obj2
        /// </summary>
        /// <typeparam name="T1"></typeparam>
        /// <typeparam name="T2"></typeparam>
        /// <param name="obj1"></param>
        /// <param name="obj2"></param>
        /// <param name="exceptProperties">Properties which are not copied</param>
        /// <returns></returns>
        static public string CopyObjectPropertyData<T1, T2>(T1 obj1, T2 obj2, string exceptProperties = null) where T1 : class
        {
            string msg = "";
            string pName = "";

            string[] arrExceptProperties = null;
            if (!string.IsNullOrWhiteSpace(exceptProperties)) arrExceptProperties = exceptProperties.Split('|');

            try
            {
                var ps1 = typeof(T1).GetProperties();
                foreach (var p1 in ps1)
                {
                    pName = p1.Name;
                    if (arrExceptProperties != null && arrExceptProperties.Contains(pName)) continue;

                    var p2 = typeof(T2).GetProperty(pName);
                    if (p2 != null && p2.CanWrite) p2.SetValue(obj2, p1.GetValue(obj1, null), null);
                }
            }
            catch (Exception ex)
            {
                msg = ex.ToString() + " @" + pName;
            }
            return msg;
        }

        public static string ValidatePhoneNumber(string value)
        {
            return ValidatePhoneNumber(value, out _);
        }
        public static string ValidatePhoneNumber(string value, out string AcceptedPhoneNumber, TypeMessage tm = TypeMessage.TM)
        {
            AcceptedPhoneNumber = "";
            if (string.IsNullOrWhiteSpace(value)) return "Số điện thoại không được để trống.";

            var msg = ValidateMobilePhoneNumber(value, out AcceptedPhoneNumber, tm);
            if (msg.Length > 0) msg = ValidateFixPhoneNumber(value, out AcceptedPhoneNumber, tm);

            return msg;
        }

        public static string ValidateMobilePhoneNumber(string value)
        {
            return ValidateMobilePhoneNumber(value, out _);
        }
        public static string ValidateMobilePhoneNumber(string value, out string AcceptedPhoneNumber, TypeMessage tm = TypeMessage.TM)
        {
            AcceptedPhoneNumber = "";
            if (string.IsNullOrWhiteSpace(value)) return "Số điện thoại không được để trống.";

            const string msgVN = "Số điện thoại di động hợp lệ chỉ gồm các chữ số từ 0 đến 9, bắt đầu bởi các đầu số 03, 05, 07, 08 hoặc 09 và dài đúng 10 chữ số.";

            string pattern = @"^(0|\+{0,1}84)([35789])(\d){8}$";

            var newPhone = value.CleanPhone();
            if (!Regex.IsMatch(newPhone, pattern))
                return
                    tm == TypeMessage.TM ? $"{value} không phải là Số điện thoại hợp lệ. {msgVN}"
                    : "Số điện thoại không hợp lệ. Vui lòng kiểm tra lại !";

            AcceptedPhoneNumber = newPhone;
            return "";
        }

        public static string ValidateFixPhoneNumber(string value)
        {
            return ValidateFixPhoneNumber(value, out _);
        }
        public static string ValidateFixPhoneNumber(string value, out string AcceptedPhoneNumber, TypeMessage tm = TypeMessage.TM)
        {
            AcceptedPhoneNumber = "";
            if (string.IsNullOrWhiteSpace(value)) return "Số điện thoại không được để trống.";

            string pattern = @"^(0|\+{0,1}84)2([48](\d){7,8}|(0[3-9]|1[0-9]|2[0-25-9]|3[2-9]|5[124-9]|6[0-39]|7[0-7]|9[0-4679])(\d){6,7})$";

            var newPhone = value.CleanPhone();
            var matches = Regex.Matches(newPhone, pattern);
            if (matches.Count == 0)
                return
                    tm == TypeMessage.TM ?
                    $"{value} không phải là Số điện thoại hợp lệ. Bạn vui lòng nhập Số điện thoại với các đầu số của các mạng, đầu số cố định, chỉ gồm các chữ số từ 0 đến 9 và dài từ 10 đến 11 chữ số."
                    :
                    "Số điện thoại không hợp lệ. Vui lòng kiểm tra lại !";

            AcceptedPhoneNumber = newPhone;
            return "";
        }

        public static string CleanPhone(this string phone)
        {
            if (string.IsNullOrEmpty(phone)) return phone;
            phone = Regex.Replace(phone, @"[(,),., ,-]", "");

            if (phone.StartsWith("+84")) return $"0{phone.Substring(3)}";
            if (phone.StartsWith("84")) return $"0{phone.Substring(2)}";

            return phone;
        }

        public static string ValidatePersonName(string value, TypeMessage tm = TypeMessage.TM)
        {
            string pattern = @"^[\p{L} \.'\-]{1,50}$";

            var matches = Regex.Matches(value, pattern);
            if (matches.Count == 0)
                return
                    tm == TypeMessage.TM ?
                    $"{value} không phải là Họ và tên người hợp lệ. Bạn vui lòng nhập Họ và tên có độ dài từ 1 đến 50 ký tự, và chỉ gồm các ký tự alphabet."
                    :
                    "Họ và tên không hợp lệ. Vui lòng kiểm tra lại !";

            return "";
        }
        public static string ValidateCCCDCMND(string value, TypeMessage tm = TypeMessage.TM)
        {
            string pattern = @"^([0-9]{9}|[0-9]{12})$";

            var matches = Regex.Matches(value, pattern);
            if (matches.Count == 0)
                return
                    tm == TypeMessage.TM ?
                    $"{value} không phải là Số CCCD/CMND hợp lệ. Bạn vui lòng nhập CCCD/CMND là các chữ số từ 0 đến 9, dài 9 hoặc 12 chữ số."
                    :
                    "Số CCCD/CMND không hợp lệ. Vui lòng kiểm tra lại !";

            return "";
        }

        public static string ValidateBirthday(DateTime? value)
        {
            if (value == null) return "Ngày tháng năm sinh không được để trống !";

            if (value.Value > DateTime.MinValue && value.Value <= DateTime.Now) return "";

            return $"{value.Value} không phải là Ngày sinh hợp lệ. Bạn vui lòng nhập theo định dạng DD/MM/YYYY (Vd: 19/10/2010) và Năm sinh trong khoảng từ năm 1900 đến năm nay.";
        }

        /// <summary>
        /// Trả về N ký tự đầu tiên của string s, thỏa mãn:
        ///   - Cắt trọn vẹn theo từ
        ///   - Thêm '...' nếu s bị cắt
        /// Ví dụ: FirstN(s, 10)
        ///   - "Việt Nam" ==> "Việt Nam"
        ///   - "12345 6789 101112" ==> "12345 6789..."
        ///   - "CongHoaXaHoi" ==> "CongHoa..."
        ///   - "Cộng hòa xã hội" ==> "Cộng hòa..."
        ///   - "             Cộng hòa xã hội" ==> "..."
        ///   - "Nghiêng nghiêng",5 ==> "Nghie..."
        /// </summary>
        /// <param name="s"></param>
        /// <param name="n"></param>
        /// <returns></returns>
        public static string FirstN(string s, int n = 10)
        {
            if (string.IsNullOrEmpty(s)) return s;
            if (s.Length <= n) return s;

            string sout = s.Remove(n); // Cắt, chỉ giữ Max n ký tự của string s

            if (s[n - 1] != ' ' && s[n] == ' ') return sout + "..."; // nếu tại vị trí n là 1 ký tự khác ' ', và ngay sau đó là ' ' thì return luôn

            var lastBlank = sout.LastIndexOf(' ');
            if (lastBlank == -1) return sout + "..."; // không có ký tự ' ' nào trong sout, return luôn.

            var i = lastBlank;
            while (sout[i] == ' ' && i > 0) i--; // tìm tiếp ký tự khác ' ' đầu tiên sau ký tự ' ' cuối cùng

            if (sout[i] == ' ') return "..."; // tìm về tới tận đầu của s rồi mà vẫn là ký tự ' '

            sout = sout.Remove(i + 1);
            sout += "...";

            return sout;
        }
        public static string ObjToString(this object obj)
        {
            if (obj == null) return "";
            return obj.ToString();
        }

        static public string GetDataTableFromXlsx(string fullPath, out DataTable dt)
        {
            string msg = "";
            dt = null;
            int rowNum = 1;
            int colNum = 1;
            try
            {
                FileInfo fi = new FileInfo(fullPath);
                if (!fi.Exists) return "File không tồn tại: " + fullPath;

                using (var pck = new ExcelPackage())
                {
                    using (var stream = File.OpenRead(fullPath))
                    {
                        pck.Load(stream);
                    }
                    var ws = pck.Workbook?.Worksheets?.First();
                    int clCount = ws?.Dimension?.End?.Column ?? 0;
                    if (clCount < 1) return "Sheet đầu tiên trống";
                    dt = new DataTable();
                    for (colNum = 1; colNum <= clCount; colNum++)
                        dt.Columns.Add(string.Format("Column {0}", colNum));

                    for (; rowNum <= ws.Dimension.End.Row; rowNum++)
                    {
                        var wsRow = ws.Cells[rowNum, 1, rowNum, ws.Dimension.End.Column];
                        DataRow row = dt.Rows.Add();
                        foreach (var cell in wsRow)
                        {
                            colNum = 1;

                            string format = cell.Style.Numberformat.Format;
                            object value = cell.Value;
                            if (format.Contains("yyyy") || format.Contains("yy"))
                            {
                                var v = cell.Value;
                                DateTime date = DateTime.MinValue;
                                if (v is double) date = DateTime.FromOADate((double)v);
                                else if (v is DateTime) date = (DateTime)v;
                                else
                                {
                                    try
                                    {
                                        date = DateTime.ParseExact(v.ToString().Trim(), "dd/MM/yyyy", CultureInfo.InvariantCulture);
                                    }
                                    catch { }
                                }
                                if (date != DateTime.MinValue) value = date.ToString("dd/MM/yyyy");
                            }
                            row[cell.Start.Column - 1] = value;
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                dt = null;
                msg = ex.ToString() + " @Row-Col: #" + rowNum + "-" + colNum;
            }
            return msg;
        }
    }
    public enum TypeMessage { TM, IM }
}
