
using CateringMaster_Web.Constant;
using CateringMaster_Web.Models;
using CommonLBR.BaseCommon;
using System.Net.NetworkInformation;

namespace CateringMaster_Web.Services.Cronjob
{
    public class ContractWorker : BackgroundService
    {
        static int waitTime = 2000;
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await Task.Run(async () =>
            {
                while (!stoppingToken.IsCancellationRequested)
                {
                    HandleUpdateContractStatusAsync();
                    await Task.Delay(waitTime, stoppingToken);
                    if (waitTime > 300000) waitTime = 300000;
                }
            });
        }

        private void HandleUpdateContractStatusAsync()
        {
            if (!(DateTime.Now.Hour > 0 && DateTime.Now.Hour < 4)) { Thread.Sleep(1000 * 60 * 60); return; }

            string msg = DBM.GetList("usp_Contract_GetListContract", out List<Contract> contracts);
            if (msg.Length > 0) Log.ProcessError($"Error - [CronJobContract_GetListContract]: {msg}");

            var activeContracts = contracts.Where(a => a.Status == ContractStatus.PREPARE && a.StartDate.Date <= DateTime.Now.Date).ToList();
            var expiredSoons = contracts.Where(a => a.Status == ContractStatus.ACTIVE && a.EndDate.Date <= DateTime.Now.Date.AddDays(14)).ToList();
            var expireds = contracts.Where(a => a.Status == ContractStatus.EXPIRED_SOON && a.EndDate.Date < DateTime.Now.Date).ToList();

            if (activeContracts.Count > 0)
            {
                msg = DBM.BulkMerge(activeContracts.Select(a => new { a.ContractID, Status = ContractStatus.ACTIVE }).ToList().ToDataTable(), "Contract");
                if (msg.Length > 0) Log.ProcessError($"Error - [CronJobContract_UpdateStatusToActive]: {msg}");
                
                // Thong bao
            }
            
            if (expiredSoons.Count > 0)
            {
                msg = DBM.BulkMerge(expiredSoons.Select(a => new { a.ContractID, Status = ContractStatus.EXPIRED_SOON }).ToList().ToDataTable(), "Contract");
                if (msg.Length > 0) Log.ProcessError($"Error - [CronJobContract_UpdateStatusToExpiredSoon]: {msg}");

                // Thong bao
            }
            
            if (expireds.Count > 0)
            {
                msg = DBM.BulkMerge(expireds.Select(a => new { a.ContractID, Status = ContractStatus.EXPIRED }).ToList().ToDataTable(), "Contract");
                if (msg.Length > 0) Log.ProcessError($"Error - [CronJobContract_UpdateStatusToExpired]: {msg}");

                // Thong bao
            }
        }
    }
}
