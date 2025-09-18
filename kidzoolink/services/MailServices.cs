using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace kidzoolink.Services
{
    public class MailService
    {
        private readonly string _fromEmail = "Kidzoolink@gmail.com"; // ton adresse Gmail
        private readonly string _appPassword = "fkii varp imvk cads"; // mot de passe d’application

        public async Task SendInvoiceAsync(string toEmail, string subject, string body, byte[] pdfBytes, string fileName)
        {
            using (var smtp = new SmtpClient("smtp.gmail.com", 587))
            {
                smtp.Credentials = new NetworkCredential(_fromEmail, _appPassword);
                smtp.EnableSsl = true;

                using (var message = new MailMessage())
                {
                    message.From = new MailAddress(_fromEmail, "Kidzoolink"); // nom de l'expéditeur
                    message.To.Add(toEmail);
                    message.Subject = subject;
                    message.Body = body;
                    message.IsBodyHtml = true;

                    // Ajouter le PDF en pièce jointe
                    if (pdfBytes != null && pdfBytes.Length > 0)
                    {
                        var attachment = new Attachment(new System.IO.MemoryStream(pdfBytes), fileName, "application/pdf");
                        message.Attachments.Add(attachment);
                    }

                    await smtp.SendMailAsync(message);
                }
            }
        }
    }
}
