using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Xml.Linq;
using Newtonsoft.Json.Linq;

namespace CommonLBR.BaseCommon
{
    /// <summary>
    /// <para>Class Result chứa kết quả trả về, dùng cho giao tiếp giữa các hệ thống, giữa Webservice-Client</para>
    /// <para>Khi trả về KQ ok, không lỗi: return Result.ResultOk;</para>
    /// <para>Khi trả về KQ ok, kèm theo object kết quả: return html.ToResultOk();</para>
    /// <para>Khi trả về KQ có lỗi: return Result.GetResultError("object is null");</para>
    /// <para>Khi trả về KQ có lỗi, cách 2: return BSS.Log.WriteErrorLog(msg).ToGeneralSystemErrorMessage().ToResultError();</para>
    /// <para>Trả về 1 KQ customize: return Result.GetResult(2, url); // Trong đó 2 là Mã tự quy định để trao đổi giữa 2 bên; url là 1 object trả về ứng với Mã</para>
    /// <para>Trả về 1 KQ customize, cách 2: return url.ToResult(2); </para>
    /// <para>Nếu cần chuyển sang Base64 object: return Result.GetResult(3, myData, true); </para>
    /// </summary>
    [Serializable()]
    public class Result
    {
        public const int Ok = 0;
        public const int Error = 1;
        public const int Unauthorized = 401;

        public int Status { get; set; }
        public int StatusCode { get; set; }
        public dynamic Object { get; set; }

        public Result() { }

        public Result(int Status, dynamic obj, bool ConvertToBase64 = false)
        {
            this.Status = Status;
            switch (this.Status)
            {
                case Ok:
                    StatusCode = (int)HttpStatusCode.OK;
                    break;
                case Error:
                    StatusCode = (int)HttpStatusCode.BadRequest;
                    break;
                case Unauthorized:
                    StatusCode = (int)HttpStatusCode.Unauthorized;
                    break;
                default:
                    StatusCode = (int)HttpStatusCode.Accepted;
                    break;
            }

            if (ConvertToBase64)
            {
                string s = null;
                Converter.ObjectToBase64String(obj, out s);
                Object = s;
            }
            else Object = obj;
        }

        static public Result ResultOk
        {
            get { return GetResultOk(); }
        }
        static public Result GetResultOk(dynamic obj = null, bool ConvertToBase64 = false)
        {
            return new Result(Ok, obj, ConvertToBase64);
        }
        static public Result GetResultError(dynamic obj)
        {
            return new Result(Error, obj);
        }
        static public Result GetResult(int Status, dynamic obj, bool ConvertToBase64 = false)
        {
            return new Result(Status, obj, ConvertToBase64);
        }
        public bool isOk
        {
            get { return Status == Ok; }
        }
        public bool isError
        {
            get { return Status != Ok; }
        }
    }

    static public class ResultStatic
    {
        static public Result ToResultOk(this int obj, bool ConvertToBase64 = false)
        {
            return new Result(Result.Ok, obj, ConvertToBase64);
        }
        static public Result ToResultOk(this float obj, bool ConvertToBase64 = false)
        {
            return new Result(Result.Ok, obj, ConvertToBase64);
        }
        static public Result ToResultOk(this double obj, bool ConvertToBase64 = false)
        {
            return new Result(Result.Ok, obj, ConvertToBase64);
        }
        static public Result ToResultOk<T>(this T obj, bool ConvertToBase64 = false) where T : class
        {
            return new Result(Result.Ok, obj, ConvertToBase64);
        }
        static public Result ToResultError<T>(this T obj, string msgError) where T : class
        {
            return new Result(Result.Error, msgError);
        }
        static public Result ToResultError(this string msgError)
        {
            return new Result(Result.Error, msgError);
        }
        static public Result ToResultError_User(this string msgError)
        {
            return new Result(Result.Error, msgError.ToMessageForUser());
        }
        static public Result ToResultError_System(this string msgError)
        {
            return new Result(Result.Error, msgError.ToGeneralSystemErrorMessage());
        }
        static public Result ToResult<T>(this T obj, int Status, bool ConvertToBase64 = false) where T : class
        {
            return new Result(Status, obj, ConvertToBase64);
        }
    }
}