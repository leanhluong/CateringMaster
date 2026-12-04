

namespace CateringMaster_Web.Services.Cronjob
{
    public class OrderWorker : BackgroundService
    {
        static int waitTime = 2000;

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            await Task.Run(async () =>
            {
                while (!stoppingToken.IsCancellationRequested)
                {
                    HandleInvoiceAsync();
                    await Task.Delay(waitTime, stoppingToken);
                    if (waitTime > 300000) waitTime = 300000;
                }
            });
        }

        private void HandleInvoiceAsync()
        {
            throw new NotImplementedException();
        }
    }
}
