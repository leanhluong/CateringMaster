using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using Microsoft.Practices.EnterpriseLibrary.Logging;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Text;
using System.Threading.Tasks;

namespace CommonLBR.BaseCommon
{
    public static class Log
    {
        static public string MessageGeneralError = "Có lỗi xảy ra. Xin vui lòng thử lại sau (lỗi đã được thông báo cho quản trị)";
        static public string MessageGeneralErrorEn = "An error occurred. Please try again later (error has been reported to admin)";
        static public string LogStoreNameWriteHistory = "sp_LogHistory_Insert";
        static public string LogStoreNameActivity = "sp_LogActivity_Insert";
        static public string LogStoreNameError = "sp_LogError_Insert";
        static public bool LogFilename { get; set; }
        static public int LogContentMaxLength { get; set; }
        const int TypeLog_UserError = 1;

        static Log()
        {
            LogFilename = (Common.GetSettingWithDefault("LogFilename", "TRUE").ToUpper() == "TRUE");
            LogContentMaxLength = Common.GetSettingWithDefault("LogContentMaxLength", "").ToNumber(4000); // mặc định 4000 char.
        }

        public static string WriteLog(object msg)
        {
            try
            {
                Logger.Write(msg);
                return "";
            }
            catch (Exception ex)
            {
                Serilog.Log.Error($"[WriteLog] Exception Message: {ex.Message} - StackTrace: {ex.StackTrace} - InnerException: {ex.InnerException}");
                return ex.ToString();
            }
        }
        /// <summary>
        /// Ghi log lịch sử của 1 Object theo ObjectGUID 
        /// </summary>
        /// <param name="dbm"></param>
        /// <param name="LogContent"></param>
        /// <param name="ObjectGUID"></param>
        /// <param name="FuncId"></param>
        /// <param name="UserID"></param>
        /// <param name="IP"></param>
        /// <returns></returns>
        static public string WriteHistoryLog(DBM dbm, string LogContent, Guid ObjectGUID, int UserID = 0, string IP = "", int FuncId = 0)
        {
            if (LogStoreNameWriteHistory == "") return "Error: No LogStoreNameHistory @WriteHistoryLog";

            if (dbm == null) return "Error: dbm is null @WriteHistoryLog";

            string msg = dbm.SetStoreNameAndParams(LogStoreNameWriteHistory, new { LogContent, ObjectGUID, FuncId, UserID, IP });
            if (msg.Length > 0) return msg;

            return dbm.ExecStore();
        }
        static public string WriteHistoryLog(DBM dbm, string LogContent, Guid ObjectGUID, long UserID = 0, string IP = "", int FuncId = 0)
        {
            if (LogStoreNameWriteHistory == "") return "Error: No LogStoreNameHistory @WriteHistoryLog";

            if (dbm == null) return "Error: dbm is null @WriteHistoryLog";

            string msg = dbm.SetStoreNameAndParams(LogStoreNameWriteHistory, new { LogContent, ObjectGUID, FuncId, UserID, IP });
            if (msg.Length > 0) return msg;

            return dbm.ExecStore();
        }
        static public string WriteHistoryLog(string LogContent, Guid ObjectGUID, int UserID = 0, string IP = "", int FuncId = 0)
        {
            return WriteHistoryLog(LogContent, new { }, ObjectGUID, UserID, IP, FuncId);
        }
        static public string WriteHistoryLog(string LogContent, Guid ObjectGUID, long UserID, string IP = "", int FuncId = 0)
        {
            return WriteHistoryLog(LogContent, new { }, ObjectGUID, UserID, IP, FuncId);
        }
        static public string WriteHistoryLog(string LogContent, string ObjectGUID, string UserID, string IP = "", int FuncId = 0)
        {
            if (LogStoreNameWriteHistory == "") return "Error: No LogStoreNameHistory @WriteHistoryLog";
            return DBM.ExecStore(LogStoreNameWriteHistory, new { LogContent, ObjectGUID, FuncId, UserID, IP });
        }
        static public string WriteHistoryLog<T>(string LogContent, T parameters, Guid ObjectGUID, int UserID = 0, string IP = "", int FuncId = 0) where T : class
        {
            if (LogStoreNameWriteHistory == "") return "Error: No LogStoreNameHistory @WriteHistoryLog";

            string s = BuildParametersToString(parameters);
            if (!string.IsNullOrWhiteSpace(s)) LogContent = LogContent + ". {" + s + "}";

            return DBM.ExecStore(LogStoreNameWriteHistory, new { LogContent, ObjectGUID, FuncId, UserID, IP });
        }
        static public string WriteHistoryLog<T>(string LogContent, T parameters, Guid ObjectGUID, long UserID = 0, string IP = "", int FuncId = 0) where T : class
        {
            if (LogStoreNameWriteHistory == "") return "Error: No LogStoreNameHistory @WriteHistoryLog";

            string s = BuildParametersToString(parameters);
            if (!string.IsNullOrWhiteSpace(s)) LogContent = LogContent + ". {" + s + "}";

            return DBM.ExecStore(LogStoreNameWriteHistory, new { LogContent, ObjectGUID, FuncId, UserID, IP });
        }

        static public string WriteActivityLog(string LogContent, Guid UserID, string IP = "")
        {
            return WriteActivityLog(LogContent, new { }, Guid.Empty, UserID, IP);
        }
        static public string WriteActivityLog(string LogContent, string UserID, string IP = "")
        {
            if (string.IsNullOrWhiteSpace(LogStoreNameActivity)) return "Error: No LogStoreNameActivity @WriteActivityLog";

            string msg = DBM.ExecStore(LogStoreNameActivity, new { LogContent, ObjectGUID = "", UserID, IP });
            if (msg.Length > 0) Serilog.Log.Error($"[WriteActivityLog] Execute store {LogStoreNameActivity} Error Content: {msg}");

            return msg;
        }
        static public string WriteActivityLog(DBM dbm, string LogContent, int UserID = 0, string IP = "")
        {
            if (dbm == null) return "Error: dbm is null @WriteHistoryLog";
            if (LogContent.Length > LogContentMaxLength) LogContent = LogContent.Substring(0, 4000);
            string msg = dbm.SetStoreNameAndParams(LogStoreNameActivity, new { LogContent, Guid.Empty });
            if (msg.Length > 0) return msg;

            return dbm.ExecStore();
        }
        static public string WriteErrorLog(DBM dbm, string LogContent, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        {
            if (string.IsNullOrWhiteSpace(LogStoreNameError)) return "Error: No LogStoreNameError @WriteErrorLog";

            LogContent = BuildLog(LogContent, new { }, memberName, sourceFilePath, sourceLineNumber);
            if (LogContent.Length > LogContentMaxLength) LogContent = LogContent.Substring(0, 4000);
            string ID = string.Empty;
            string msg = dbm.SetStoreNameAndParams(LogStoreNameError, new { LogContent, TypeLog = 0 });
            if (msg.Length > 0) return msg;
            string ret = dbm.ExecStore();
            if (ret.Length > 0)
            {
                // writeLog(ret);
                Console.WriteLine(ret);
                File.AppendAllText(Path.Combine(Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location), "Error_log.txt"), "\r\n" + ret);
                //Serilog.Log.Error($"[WriteErrorLog] Execute store {LogStoreNameError} Error Content: {ret}");
                return "0";
            }
            else return ID;
        }
        static public string WriteActivityLog(string LogContent, Guid ObjectGUID, Guid UserID, string IP = "")
        {
            return WriteActivityLog(LogContent, new { }, ObjectGUID, UserID, IP);
        }
        static public string WriteActivityLog<T>(string LogContent, T parameters, Guid ObjectGUID, Guid UserID, string IP = "") where T : class
        {
            if (string.IsNullOrWhiteSpace(LogStoreNameActivity)) return "Error: No LogStoreNameActivity @WriteActivityLog";

            string s = BuildParametersToString(parameters);
            if (s.Length > LogContentMaxLength) s = s.Substring(0, 4000);
            if (!string.IsNullOrWhiteSpace(s)) LogContent = LogContent + ". {" + s + "}";

            string msg = DBM.ExecStore(LogStoreNameActivity, new { LogContent, ObjectGUID, UserID, IP });
            if (msg.Length > 0) Serilog.Log.Error($"[WriteActivityLog] Execute store {LogStoreNameActivity} Error Content: {msg}");

            return msg;
        }

        /// <summary> Dùng để ghi log, không cần ghi các biến dùng cho debug
        /// <para>Example: Log.WriteErrorLog("Bi loi");</para>
        /// </summary>
        /// <returns>Giá trị trả về khi có lỗi là nội dung lỗi; khi không có lỗi là id của row trong bảng ứng với lỗi vừa được ghi lại</returns>
        static public string WriteErrorLog(string message, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        {

            if (sourceLineNumber == 0)
            {
                try
                {
                    StackTrace stackTrace = new StackTrace();
                    var source = stackTrace.GetFrame(1);
                    sourceLineNumber = source.GetFileLineNumber();
                    if (string.IsNullOrEmpty(sourceFilePath)) sourceFilePath = source.GetFileName();
                }
                catch (Exception ex)
                {
                    Serilog.Log.Error($"[WriteErrorLog] Exception Message: {ex.Message} - StackTrace: {ex.StackTrace} - InnerException: {ex.InnerException}");
                }
            }
            return WriteErrorLog(message, new { }, typeLog, memberName, sourceFilePath, sourceLineNumber);
        }
        static public string WriteErrorLog<T>(T parameters, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            return WriteErrorLog("", parameters, typeLog, memberName, sourceFilePath, sourceLineNumber);
        }

        /// <summary> Dùng để ghi log, đồng thời ghi cả các biến cần cho debug
        /// <para>
        /// Example: Log.WriteErrorLog("Bi loi", new { var1, var2, var3 });
        /// Example: cần ghi exception: Log.WriteErrorLog("Bi loi", new { Exception=ex.ToString() });
        /// Example: cần ghi exception và biến: Log.WriteErrorLog("Bi loi", new { var1, var2, var3, Exception=ex.ToString() });</para>
        /// </summary>
        /// <returns>Giá trị trả về khi có lỗi là nội dung lỗi; khi không có lỗi là id của row trong bảng ứng với lỗi vừa được ghi lại</returns>
        static public string WriteErrorLog<T>(string message, T parameters, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            if (string.IsNullOrWhiteSpace(LogStoreNameError)) return "Error: No LogStoreNameError @WriteErrorLog";

            string LogContent = BuildLog(message, parameters, memberName, sourceFilePath, sourceLineNumber);
            if (LogContent.Length > LogContentMaxLength) LogContent = LogContent.Substring(0, LogContentMaxLength);
            string ID = string.Empty;
            string ret = DBM.ExecStore(LogStoreNameError, new { LogContent, TypeLog = typeLog }, "ID", out ID);
            if (ret.Length > 0)
            {
                // writeLog(ret);
                Serilog.Log.Error($"[WriteErrorLog] Execute store {LogStoreNameError} Error Content: {ret}");
                return "0";
            }
            else return ID;
        }
        //static public Result WriteErrorLog_ToResult_User(string message, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        //{
        //    return WriteErrorLog_ToResult_User(message, new { }, typeLog, memberName, sourceFilePath, sourceLineNumber);
        //}
        //static public Result WriteErrorLog_ToResult_User<T>(string message, T parameters, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        //{
        //    var msg = WriteErrorLog(message, parameters, typeLog, memberName, sourceFilePath, sourceLineNumber);
        //    return msg.ToResultError_User();
        //}
        //static public Result WriteErrorLog_ToResult_System(string message, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        //{
        //    return WriteErrorLog_ToResult_System(message, new { }, typeLog, memberName, sourceFilePath, sourceLineNumber);
        //}
        //static public Result WriteErrorLog_ToResult_System<T>(string message, T parameters, int typeLog = 0, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        //{
        //    var msg = WriteErrorLog(message, parameters, typeLog, memberName, sourceFilePath, sourceLineNumber);
        //    return msg.ToResultError_System();
        //}

        /// <summary> Trả về thông báo lỗi
        /// <para>Example: Log.WriteErrorLog("Bi loi", new { var1, var2, var3, Exception=ex.ToString() }).ToMessage();
        ///       Sẽ trả về nội dung "Có lỗi xảy ra. Xin vui lòng thử lại sau hoặc thông báo với quản trị (#130)" </para>
        /// <para>Example: Log.WriteErrorLog("Bi loi", new { var1 }).ToMessage("Thông báo lỗi: ");
        ///       Sẽ trả về nội dung "Thông báo lỗi: (#130)" </para>
        /// </summary>
        const string FirstQuotes = " [!|";
        const string LastQuotes = "|!]";
        static public string ToGeneralSystemErrorMessage(this string content)
        {
            return MessageGeneralErrorEn + " [#" + content + "]";
        }
        static public string ToMessage(this string content, string message)
        {
            if (message.Length == 0) return MessageGeneralErrorEn + " [#" + content + "]";
            else return message + " [#" + content + "]";
        }
        static public string ToMessage(this string content, Func<string, string> BuildMessage)
        {
            string message = BuildMessage(content);

            return content.ToMessage(message);
        }

        static public string MessageForUser = "[MessageForUser] ";
        static public string MoreDetailLog = "[MoreDetailLog] ";
        static public string ToMessageForUser(this string msg)
        {
            return MessageForUser + msg;
        }
        static public string ToUMMessage(this string msg, string prefixLog)
        {
            return msg.ToUMMessage(prefixLog, new { });
        }

        /// <summary>
        /// To MessageForUser and Meaningful Message: To MessageForUser đồng thời cũng ghi log MNF
        /// + Cách sử dụng:
        ///      if (username.Length > 50) return "Tên đăng nhập không được dài quá 50 ký tự".ToUMMessage("Login", new { username })
        ///      Hiển thị cho User: => Tên đăng nhập không được dài quá 50 ký tự
        ///      ==> Log: Login: username: xxxxxxxxxxxxxx -> Tên đăng nhập không được dài quá 50 ký tự 
        /// </summary>
        static public string ToUMMessage<T>(this string msg, string prefixLog, T parameters) where T : class
        {
            return (MessageForUser + msg).ToMNFMessage(prefixLog, parameters);
        }
        static public string ToMNFMessage(this string msg, string prefixLog)
        {
            return ToMNFMessage(msg, prefixLog, new { });
        }
        /// <summary>
        /// To Meaningful Message: Cách sử dụng
        ///      if (msg.Length > 0) return msg.ToMNFMessage("ConfirmOTP.UpdateStatusID");
        ///        ==> Log: ConfirmOTP.UpdateStatusID -> {msg}
        ///        
        /// hoặc if (msg.Length > 0) return msg.ToMNFMessage("ConfirmOTP.UpdateStatusID", new {confirmOTP_S0.ID});   
        ///        ==> Log: ConfirmOTP.UpdateStatusID: ID: 12345 -> {msg}
        ///        
        /// hoặc msg = ConfirmOTP.GetOneByPhoneNumber(s0, RegisterUserInput.OTP, out ConfirmOTP confirmOTP_S0);
        ///      if (msg.Length > 0) return msg.ToMNFMessage("ConfirmOTP.GetOneByPhoneNumber", new {s0, RegisterUserInput.OTP});
        ///        ==> Log: ConfirmOTP.GetOneByPhoneNumber: s0: 0912345678; OTP: 123456 -> {msg}
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <param name="msg"></param>
        /// <param name="prefixLog"></param>
        /// <param name="parameters"></param>
        /// <returns></returns>
        static public string ToMNFMessage<T>(this string msg, string prefixLog, T parameters) where T : class
        {
            var sp = BuildParametersToString(parameters);
            if (!string.IsNullOrEmpty(sp)) sp = ": " + sp;

            return $"{msg}{MoreDetailLog}{prefixLog}{sp}";
        }

        /// <summary>
        /// Ghi log MNF sau đó return Result error, type SE hay UE là do msg quyết định
        /// </summary>        
        static public Result ToMNFResultError(this string msg, string prefixLog)
        {
            return ProcessAndToResultError(msg.ToMNFMessage(prefixLog, new { }));
        }

        /// <summary>
        /// Ghi log MNF sau đó return Result error và show msg for User
        /// </summary>  
        static public Result ToUMNFResultError(this string msg, string prefixLog)
        {
            return ProcessAndToResultError(msg.ToUMMessage(prefixLog, new { }));
        }

        /// <summary>
        /// Hàm gộp của 3 hàm: ProcessLog, ToMNFMessage và ToResultError
        /// + Cách sử dụng: 
        ///      if (msg.Length > 0) return msg.ToMNFResultError("ConfirmOTP.UpdateStatusID");
        ///      ==> Log: ConfirmOTP.UpdateStatusID -> {msg} 
        ///      ==> Return về FE: Có lỗi xảy ra...
        /// </summary>
        static public Result ToMNFResultError<T>(this string msg, string prefixLog, T parameters) where T : class
        {
            return ProcessAndToResultError(msg.ToMNFMessage(prefixLog, parameters));
        }

        static public string GetMessageForUser(this string msg)
        {
            if (!IsMessageForUser(msg)) return null;

            if (msg.Contains(MoreDetailLog)) msg = msg.Substring(0, msg.IndexOf(MoreDetailLog));

            return msg.Replace(MessageForUser, "");
        }
        static public bool IsMessageForUser(this string msg)
        {
            return msg.Contains(MessageForUser);
        }
        /// <summary>
        /// ProcessError và DoProcessError: Hàm xử lý lỗi trả về sau các lệnh dạng: 
        ///     msg = DoSomething(Input1, Input2... out Output);
        ///     ProcessError(msg);
        /// Cách gọi tương đương 2 lệnh trên: msg = DoSomething(Input1, Input2... out Output).DoProcessError();
        /// Nếu cần ghi thêm các tham số như UserID, IP: msg = DoSomething(Input1, Input2... out Output).DoProcessError(new { UserID, IP });
        /// Nếu muốn hiện PU thông báo lỗi: msg = DoSomething(Input1, Input2... out Output).DoProcessError(this);
        /// Nếu muốn chống bruteforce: msg = DoSomething(Input1, Input2... out Output).DoProcessError(IP: Request.UserHostAddress);
        /// Có thể kết hợp: msg = DoSomething(Input1, Input2... out Output).DoProcessError(new { UserID, IP }, this, IP: Request.UserHostAddress);
        /// 
        /// Có 2 loại lỗi khi thực hiện 1 hàm (như hàm DoSomething ở trên): 
        ///     E1. Lỗi khi thực hiện các lệnh của chương trình, liên quan tới hệ thống: vd Exception khi query DB, thao tác file/folder, try... catch... 
        ///     Lỗi loại này chỉ cần thông báo chung chung cho user: "Có lỗi xảy ra. Xin vui lòng thử lại sau hoặc thông báo với quản trị" kèm theo ID log lỗi chi tiết đã được ghi lại trong DB
        ///     
        ///     E2. Lỗi do input của user không hợp lệ khi validate: vd SĐT, email không đúng khuôn dạng, không nhập Username, cấp số Hóa đơn trong dải số đã hết số có thể cấp... 
        ///     Lỗi loại này cần thông báo cho user biết chi tiết lỗi (lỗi do gì, do vi phạm validate nào...)
        ///     
        /// Trong DoSomething, có thể xảy ra 1 trong 2 loại lỗi trên. 
        ///     - Với loại lỗi E1: trả về lỗi theo dạng if (msg.Length > 0) return msg;
        ///     - Với loại lỗi E2: trả về lỗi theo dạng return "Nội dung hiển thị cho user ở client".ToMessageForUser();
        /// Sau khi gọi DoSomething, nhận về 1 string msg. Gọi Log.ProcessError(msg) để xử lý lỗi này.
        /// ProcessError trả về string là nội dung sẽ hiển thị cho user để hàm gọi xử lý tiếp nếu cần (vd có thể gán lblWarning.Text = messageToUser nếu không hiện Popup thông báo lỗi). 
        /// Ghi chú: các store SQL cũng áp dụng được, ví dụ:
        ///    SET @OutMsg = N'[MessageForUser] Dải số đã hết. Bạn không thể cấp số Hoá đơn này'
        ///    SELECT @OutMsg AS OutMsg
        ///    RETURN ;
        /// </summary>
        /// <param name="msg"></param>
        /// <param name="page">Là Page hay UserControl để hiển thị nội dung thông báo lỗi dưới client. Null: không cần hiển thị ở client</param>
        /// <param name="IP">Là IP của user. Nếu cần chống bruteforce thì truyền IP khác null vào. Nếu lỗi loại E2 (do user gây ra) và IP khác null/rỗng thì add vào BruteForceGuard</param>
        /// <param name="width"></param>
        /// <param name="IsPartner">Tham số xác định có phải là Partner của Bkav không để áp dụng số lần sai trong luật BruteForce</param>
        /// <param name="memberName"></param>
        /// <param name="sourceFilePath"></param>
        /// <param name="sourceLineNumber"></param>
        //static public string ProcessError(string msg, Page page, string IP = null
        //    , int typeLog = 0, int width = 800, bool IsPartner = false
        //    , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        //{
        //    return ProcessError(msg, new { }, page, IP, typeLog, width, IsPartner, memberName, sourceFilePath, sourceLineNumber);
        //}
        static public string ProcessError(string msg, string IP = null, int typeLog = 0
            , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
            , [CallerLineNumber] int sourceLineNumber = 0)
        {
            return ProcessError(msg, new { }, IP, false, typeLog, memberName, sourceFilePath, sourceLineNumber);
        }

        static public Result ProcessAndToResultError(string msg, string IP = null, int typeLog = 0, bool IsPartner = false
            , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
            , [CallerLineNumber] int sourceLineNumber = 0)
        {
            return ProcessError(msg, new { }, IP, IsPartner, typeLog, memberName, sourceFilePath, sourceLineNumber).ToResultError();
        }
        //static public Result ProcessAndToResultError(string msg, Page page, string IP = null, int typeLog = 0
        //    , int width = 800, bool IsPartner = false
        //    , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
        //    , [CallerLineNumber] int sourceLineNumber = 0)
        //{
        //    return ProcessError(msg, new { }, page, IP, typeLog, width, IsPartner, memberName, sourceFilePath, sourceLineNumber).ToResultError();
        //}

        static public string ProcessError<T>(string msg, T parameters, string IP = null, bool IsPartner = false, int typeLog = 0
            , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
            , [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            if (msg == null || msg.Length == 0) return ""; // không có lỗi

            return DoProcessError(msg, parameters, IP, typeLog, false, memberName, sourceFilePath, sourceLineNumber);
        }
        //static public string ProcessError<T>(string msg, T parameters, Page page, string IP = null, int typeLog = 0
        //    , int width = 800, bool IsPartner = false
        //    , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        //{
        //    if (msg == null || msg.Length == 0) return ""; // không có lỗi

        //    if (parameters is Page)
        //    {
        //        page = parameters as Page;
        //        parameters = null;
        //    }
        //    string messageToUser = DoProcessError(msg, parameters, IP, typeLog, false, memberName, sourceFilePath, sourceLineNumber);

        //    if (page != null) messageToUser.ShowErrorPopup(page, width);

        //    return messageToUser;
        //}
        static public string DoProcessError<T>(string msg, T parameters, string IP = null, int typeLog = 0
            , bool IsPartner = false
            , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            if (msg.IsMessageForUser() && typeLog == 0) typeLog = TypeLog_UserError;
            string id = WriteErrorLog(msg.Replace(MessageForUser, "").Replace(MoreDetailLog, ", "), parameters, typeLog, memberName, sourceFilePath, sourceLineNumber);

            string messageToUser = msg.GetMessageForUser();
            if (string.IsNullOrWhiteSpace(messageToUser)) // Không có message cho user ==> ghi log lỗi vào DB, trả về lỗi chung chung và id log trong DB cho user
            {
                messageToUser = id.ToGeneralSystemErrorMessage();
            }
            /*Có message và nếu truyền IP khác null/rỗng vào đồng nghĩa với việc muốn thêm 
             1 lần thử thất bại vào BruteForceGuard (nhằm chống bruteforce)*/
            //if (!string.IsNullOrWhiteSpace(IP)) BruteForceGuard.AddFailure(IP, messageToUser, IsPartner);

            return messageToUser;
        }
        /// <summary>
        /// ProcessError và DoProcessError: Hàm xử lý lỗi trả về sau các lệnh dạng: 
        ///     msg = DoSomething(Input1, Input2... out Output);
        ///     ProcessError(msg);
        /// Cách gọi tương đương 2 lệnh trên: msg = DoSomething(Input1, Input2... out Output).DoProcessError();
        /// Nếu cần ghi thêm các tham số như UserID, IP: msg = DoSomething(Input1, Input2... out Output).DoProcessError(new { UserID, IP });
        /// Nếu muốn hiện PU thông báo lỗi: msg = DoSomething(Input1, Input2... out Output).DoProcessError(this);
        /// Nếu muốn chống bruteforce: msg = DoSomething(Input1, Input2... out Output).DoProcessError(IP: Request.UserHostAddress);
        /// Có thể kết hợp: msg = DoSomething(Input1, Input2... out Output).DoProcessError(new { UserID, IP }, this, IP: Request.UserHostAddress);
        /// 
        /// Có 2 loại lỗi khi thực hiện 1 hàm (như hàm DoSomething ở trên): 
        ///     E1. Lỗi khi thực hiện các lệnh của chương trình, liên quan tới hệ thống: vd Exception khi query DB, thao tác file/folder, try... catch... Lỗi loại này chỉ cần thông báo chung chung cho user: "Có lỗi xảy ra. Xin vui lòng thử lại sau hoặc thông báo với quản trị" kèm theo ID log lỗi chi tiết đã được ghi lại trong DB
        ///     E2. Lỗi do input của user không hợp lệ khi validate: vd SĐT, email không đúng khuôn dạng, không nhập Username, cấp số Hóa đơn trong dải số đã hết số có thể cấp... Lỗi loại này cần thông báo cho user biết chi tiết lỗi (lỗi do gì, do vi phạm validate nào...)
        /// Trong DoSomething, có thể xảy ra 1 trong 2 loại lỗi trên. 
        ///     - Với loại lỗi E1: trả về lỗi theo dạng if (msg.Length > 0) return msg;
        ///     - Với loại lỗi E2: trả về lỗi theo dạng return "Nội dung hiển thị cho user ở client".ToMessageForUser();
        /// Sau khi gọi DoSomething, nhận về 1 string msg. Gọi Log.ProcessError(msg) để xử lý lỗi này.
        /// ProcessError trả về string là nội dung sẽ hiển thị cho user để hàm gọi xử lý tiếp nếu cần (vd có thể gán lblWarning.Text = messageToUser nếu không hiện Popup thông báo lỗi). 
        /// Ghi chú: các store SQL cũng áp dụng được, ví dụ:
        ///    SET @OutMsg = N'[MessageForUser] Dải số đã hết. Bạn không thể cấp số Hoá đơn này'
        ///    SELECT @OutMsg AS OutMsg
        ///    RETURN ;
        /// </summary>
        /// <param name="msg"></param>
        /// <param name="parameters">Các tham số cần ghi log</param>
        /// <param name="page">Là Page hay UserControl để hiển thị nội dung thông báo lỗi dưới client. Null: không cần hiển thị ở client</param>
        /// <param name="IP">Là IP của user. Nếu cần chống bruteforce thì truyền IP khác null vào. Nếu lỗi loại E2 (do user gây ra) và IP khác null/rỗng thì add vào BruteForceGuard</param>
        /// <param name="width"></param>
        /// <param name="IsPartner"></param>
        /// <param name="memberName"></param>
        /// <param name="sourceFilePath"></param>
        /// <param name="sourceLineNumber"></param>
        //static public string DoProcessError<T>(this string msg, T parameters, Page page = null, string IP = null, int typeLog = 0
        //, int width = 800, bool IsPartner = false
        //    , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
        //    , [CallerLineNumber] int sourceLineNumber = 0) where T : class
        //{
        //    return ProcessError(msg, parameters, page, IP, typeLog, width, IsPartner, memberName, sourceFilePath, sourceLineNumber);
        //}
        //static public string DoProcessError(this string msg, Page page = null, string IP = null, int typeLog = 0
        //    , int width = 800, bool IsPartner = false
        //    , [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = ""
        //    , [CallerLineNumber] int sourceLineNumber = 0)
        //{
        //    return ProcessError(msg, new { }, page, IP, typeLog, width, IsPartner, memberName, sourceFilePath, sourceLineNumber);
        //}
        static public bool HasError(this string msg)
        {
            return !string.IsNullOrWhiteSpace(msg);
        }

        static public string AddLog<T>(this string msg, T parameters) where T : class
        {
            return msg + ": " + BuildParametersToString(parameters);
        }
        static public string BuildLog<T>(T parameters, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            return BuildLog("", parameters, memberName, sourceFilePath, sourceLineNumber);
        }
        static public string BuildLog<T>(string message, T parameters, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0) where T : class
        {
            string s = BuildParametersToString(parameters);
            if (s != "") s = ". {" + s + "}";

            int i = sourceFilePath.LastIndexOf('\\') + 1;
            return BuildLog(message + s, memberName, sourceFilePath.Substring(i), sourceLineNumber);
        }
        static public string BuildLog(string message, [CallerMemberName] string memberName = "", [CallerFilePath] string sourceFilePath = "", [CallerLineNumber] int sourceLineNumber = 0)
        {
            string sFileName = "";
            if (LogFilename) sFileName = ", " + sourceFilePath + ": " + sourceLineNumber;

            return message + " at " + memberName + sFileName;
        }
        static public string BuildParametersToString<T>(T parameters) where T : class
        {
            if (parameters == null) return "";

            string ret = "";
            var ps = typeof(T).GetProperties();
            foreach (var p in ps)
                ret += p.Name + ": " + p.GetValue(parameters, null) + "; ";

            return ret.TrimEnd(' ', ';');
        }
    }
}
