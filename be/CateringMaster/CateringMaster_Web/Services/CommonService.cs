using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewEngines;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Razor;
using CommonLBR.BaseCommon;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface ICommonService
    {
        string GetReport(DateTime startDate, DateTime endDate, string? customerID, int CurrentPage, int pageSize, out object result);
        Task<string> RenderAsync<TViewModel>(string templateFileName, TViewModel viewModel);
    }
    public class CommonService : ICommonService
    {
        private IRazorViewEngine _viewEngine;
        private readonly IServiceProvider _serviceProvider;
        private readonly ITempDataProvider _tempDataProvider;

        public CommonService
        (
            IRazorViewEngine viewEngine,
            IServiceProvider serviceProvider,
            ITempDataProvider tempDataProvider
        )
        {
            _viewEngine = viewEngine;
            _serviceProvider = serviceProvider;
            _tempDataProvider = tempDataProvider;
        }
        public async Task<string> RenderAsync<TViewModel>(string templateFileName, TViewModel viewModel)
        {
            var httpContext = new DefaultHttpContext
            {
                RequestServices = _serviceProvider
            };

            var actionContext = new ActionContext(httpContext, new RouteData(), new ActionDescriptor());

            await using var outputWriter = new StringWriter();
            var viewResult = _viewEngine.FindView(actionContext, templateFileName, false);
            var viewDictionary = new ViewDataDictionary<TViewModel>(new EmptyModelMetadataProvider(), new ModelStateDictionary())
            {
                Model = viewModel
            };

            var tempDataDictionary = new TempDataDictionary(httpContext, _tempDataProvider);
            if (!viewResult.Success)
            {
                throw new KeyNotFoundException(
                    $"Không thể hiển thị html, file mẫu {templateFileName} không tồn tại");
            }

            try
            {
                var viewContext = new ViewContext(actionContext, viewResult.View, viewDictionary,
                    tempDataDictionary, outputWriter, new HtmlHelperOptions());

                await viewResult.View.RenderAsync(viewContext);
                return outputWriter.ToString();
            }
            catch (Exception ex)
            {
                Log.ProcessError(ex.Message + $". Inner: {ex.InnerException}. Stacktrace: {ex.StackTrace}");
                return string.Empty;
            }
        }

        public string GetReport(DateTime startDate, DateTime endDate, string? customerID, int currentPage, int pageSize, out dynamic result)
        {
            result = new ExpandoObject();
            string msg = "";
            if (string.IsNullOrEmpty(customerID))
            {
                msg = GetReportForAll(startDate, endDate, currentPage, pageSize, out result);
                if (msg.Length > 0) return msg;
            }
            else
            {
                msg = GetReportForCus(startDate, endDate, customerID, currentPage, pageSize, out result);
                if (msg.Length > 0) return msg;
            }

            return "";
        }

        private string GetReportForAll(DateTime startDate, DateTime endDate, int currentPage, int pageSize, out dynamic result)
        {
            result = new ExpandoObject();

            try
            {
                string msg = Common.Paging("usp_Report_GetAllCus", new
                {
                    startDate,
                    endDate,
                    currentPage,
                    pageSize
                }, out int Total, out List<ReportVM> output);
                if (msg.Length > 0) return msg;

                result.Data = output.Select((a,index) => new
                {
                    id = index+1,
                    count = output.Count(x => x.CustomerCode == a.CustomerCode),
                    a.CustomerCode,
                    a.CompanyName,
                    a.MealName,
                    a.OrderDate,
                    a.DeliveryNote,
                    a.Price,
                    a.EstimatedQuantity,
                    a.ActualQuantity,
                    a.TotalPrice
                });
                result.Total = Total;
                result.TotalMoney = output.Sum(a => a.TotalPrice);

            }
            catch(Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        private string GetReportForCus(DateTime startDate, DateTime endDate, string customerID, int currentPage, int pageSize, out dynamic result)
        {
            result = new ExpandoObject();

            try
            {
                string msg = Common.Paging("usp_Report_GetForCus", new
                {
                    customerID,
                    startDate,
                    endDate,
                    currentPage,
                    pageSize
                }, out int Total, out List<ReportVM> output);
                if (msg.Length > 0) return msg;

                result.Data = output.Select((a, index) => new
                {
                    id = index + 1,
                    count = output.Count(x => x.OrderDate == a.OrderDate),
                    a.CustomerCode,
                    a.CompanyName,
                    a.MealName,
                    a.OrderDate,
                    a.DeliveryNote,
                    a.Price,
                    a.EstimatedQuantity,
                    a.ActualQuantity,
                    a.TotalPrice
                });
                result.Total = Total;
                result.TotalMoney = output.Sum(a => a.TotalPrice);

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }
    }
}
