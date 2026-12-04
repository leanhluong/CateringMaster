using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System.Collections.Concurrent;
using System.ComponentModel.DataAnnotations;
using System.Globalization;

public static class Ultils
{
    public static DateTime Jan1st1970 = new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc);
    public static long ConvertTimeToTick1970(this DateTime time)
    {
        return (long)(time.ToUniversalTime() - Jan1st1970).TotalMilliseconds;
    }

    public static DateTime ChangeTickToDateTime1970(this long time)
    {
        return new DateTime(1970, 01, 01).AddMilliseconds(time).ToLocalTime().Date;

    }

    public static string ToObject<T>(this JObject data, string key, out T t)
    {
        t = default(T);
        try
        {
            if (data == null || string.IsNullOrWhiteSpace(key)) return "key is null or empty @JObjectToOject";
            if (data[key] == null) return string.Format("data[key] is null (key: {0})", key);

            t = data[key].ToObject<T>();
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static string ToString(this JObject data, string key, out string str)
    {
        str = "";
        try
        {
            if (string.IsNullOrWhiteSpace(key)) return "key is null or empty @JObjectToString";
            if (data[key] == null) return string.Format("data[key] is null (key: {0})", key);

            str = data[key].ToString();
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static string ToNumber(this JObject data, string key, out int number)
    {
        number = 0;
        try
        {
            string msg = data.ToString(key, out string str);
            if (msg.Length > 0) return msg;

            number = int.Parse(str);
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static string ToGuid(this JObject data, string key, out Guid guid)
    {
        guid = Guid.Empty;
        try
        {
            string msg = data.ToString(key, out string str);
            if (msg.Length > 0) return msg;

            guid = Guid.Parse(str);
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static string ToDateTime(this JObject data, string key, out DateTime date)
    {
        date = DateTime.Now;
        try
        {
            string msg = data.ToString(key, out string str);
            if (msg.Length > 0) return msg;

            date = DateTime.Parse(str);
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static string ToBool(this JObject data, string key, out bool b)
    {
        b = true;
        try
        {
            string msg = data.ToString(key, out string str);
            if (msg.Length > 0) return msg;

            b = bool.Parse(str);
            return "";
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
    public static bool IsValidDateTime(string value)
    {
        DateTime dateTime;
        if (DateTime.TryParseExact(value, "dd/MM/yyyy", CultureInfo.InvariantCulture,
            DateTimeStyles.None, out dateTime))
        {
            return true;
        }
        return false;
    }
    public static void AddRange<T>(this ConcurrentBag<T> @this, IEnumerable<T> toAdd)
    {
        foreach (var element in toAdd)
        {
            @this.Add(element);
        }
    }
    public static void Remove<T>(this ConcurrentBag<T> bag, T item)
    {
        while (bag.Count > 0)
        {
            bag.TryTake(out T result);

            if (result != null && Equals(result, item))
            {
                break;
            }

            bag.Add(result);
        }
    }

    public static ContentResult GetCacheResponse(object cacheResponse)
    {
        var jsonSerializerSettings = new JsonSerializerSettings();
        var contentResult = new ContentResult
        {
            Content = JsonConvert.SerializeObject(cacheResponse, jsonSerializerSettings),
            ContentType = "application/json",
            StatusCode = 200
        };
        return contentResult;
    }

    public static DateTime? ToDateTime(this string s, string format)
    {
        try
        {
            var r = DateTime.ParseExact(s: s, format: format, provider: CultureInfo.CurrentCulture);
            return r;
        }
        catch (FormatException)
        {
            return null;
        }
    }

    public static string GetClientIpAddress(HttpContext _httpContext)
    {
        string result = _httpContext.Request.Headers["X-Forwarded-For"].FirstOrDefault() ?? "";
        if (string.IsNullOrEmpty(result)) result = _httpContext.Connection.RemoteIpAddress.MapToIPv4().ToString();
        return result;
    }

    //public static string GetListPaging<T>(dynamic searchInput, string storeName, string paggingID, out List<T> lt, out int total) where T : class
    //{
    //    lt = null; total = 0;
    //    string msg = Paging.ExecByStoreMySQL(storeName, paggingID, searchInput, out lt, out total);
    //    return msg;
    //}
    public static bool IsValid(this object obj, out List<ValidationResult> results)
    {
        results = new List<ValidationResult>();
        if (obj == null) return false;
        return Validator.TryValidateObject(obj, new ValidationContext(obj), results, true);
    }
}