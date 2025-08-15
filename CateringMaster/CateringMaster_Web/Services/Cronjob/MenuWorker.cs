
using CateringMaster_Web.Constant;
using CommonLBR.BaseCommon;
using System.Collections.Generic;

namespace CateringMaster_Web.Services.Cronjob
{
    public class MenuWorker : BackgroundService
    {
        //private readonly INotificationService _iNotificationService;
        //public MenuWorker(INotificationService iNotificationService)
        //{
        //    _iNotificationService = iNotificationService;
        //}


        static int waitTime = 2000;
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await Task.Run(async () =>
            {
                while (!stoppingToken.IsCancellationRequested)
                {
                    HandleCreateMenuAsync();
                    await Task.Delay(waitTime, stoppingToken);
                    if (waitTime > 300000) waitTime = 300000;
                }
            });
        }

        private void HandleCreateMenuAsync()
        {
            // Nếu không phải thứ 4 lúc 0-4h thì sleep 
            if (!(DateTime.Now.DayOfWeek == DayOfWeek.Wednesday && DateTime.Now.Hour > 0 && DateTime.Now.Hour < 4)) { Thread.Sleep(1000 * 60 * 60); return; }

            var FromDate = DateTime.Now.AddDays(7 - (int)DateTime.Now.DayOfWeek + (int)DayOfWeek.Monday);
            string msg = DBM.GetList("usp_Customer_GetListCusNoNextWeekMenu", new { FromDate, ToDate = FromDate.AddDays(6) }, out List<string> CustomerID);
            if (msg.Length > 0) Log.ProcessError($"Error - [CronJobMenu_GetListCusNoNextWeekMenu]: {msg}");

            if (CustomerID == null || CustomerID.Count == 0) { waitTime += 20000; return; }
            waitTime = 2000;

            msg = DBM.BulkCopy(CustomerID.Select(a => new
            {
                WeeklyMenuID = Guid.NewGuid().ToString(),
                FromDate,
                ToDate = FromDate.AddDays(6),
                Status = WeekMenuStatus.Pending,
                CustomerID = a,
                IsDraft = true
            }).ToList().ToDataTable(), "WeeklyMenu");
            if (msg.Length > 0) Log.ProcessError($"Error - [CronJobMenu_InsertWeekMenu]: {msg}");


            //_iNotificationService.AddNotification(new NotificationAddVM
            //{
            //    UserID = new List<string> { "HeadChef" },
            //    Title = "Ca ăn theo hợp đồng",
            //    Content = "Thông tin về ca ăn của công ty đã được thêm vào hệ thống vui lòng kiểm tra lại và xác nhận thông tin.",
            //    Type = 1
            //});
        }
    }
}
