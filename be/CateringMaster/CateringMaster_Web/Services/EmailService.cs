using MailKit.Security;
using MailKit.Net.Smtp;
using MimeKit.Text;
using MimeKit;
using CateringMaster_Web.ViewModels;

namespace CateringMaster_Web.Services
{
    public interface IEmailService
    {
        string SendEmail(EmailSendInputModel input);
    }
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string SendEmail(EmailSendInputModel request)
        {
            var email = new MimeMessage();
            var EmailDisplayName = _configuration["EmailSettings:DisplayName"];
            email.From.Add(new MailboxAddress(EmailDisplayName, _configuration["EmailSettings:FromEmail"]));
            email.To.Add(MailboxAddress.Parse(request.To));
            email.Subject = request.Subject;
            email.Body = new TextPart(TextFormat.Html) { Text = request.Body };

            using var smtp = new SmtpClient();
            try
            {
                smtp.Connect(_configuration["EmailSettings:SmtpHost"], 587, SecureSocketOptions.StartTls);
                smtp.Authenticate(_configuration["EmailSettings:FromEmail"], _configuration["EmailSettings:AppPassword"]);
                smtp.Send(email);
            }
            catch (Exception e) { return e.Message; }
            finally { smtp.Disconnect(true); }

            return "";
        }
    }
}
