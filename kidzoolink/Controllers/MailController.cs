using Microsoft.AspNetCore.Mvc;
using kidzoolink.Services;
using System.Text;
using kidzoolink.models.dtos;
namespace kidzoolink.Controllers
{
    [ApiController]
    [Route("api/[controller]")]



    public class MailController : ControllerBase
    {
        private readonly MailService _mailService;

        public MailController(MailService mailService)
        {
            _mailService = mailService;
        }

        [HttpPost("send-invoice")]
        public async Task<IActionResult> SendInvoice([FromBody] MailRequestDto request)
        {
            byte[] pdfBytes = null;

            if (!string.IsNullOrEmpty(request.PdfBase64))
            {
                Console.WriteLine("Base64 reçu (début C#) : "
            + request.PdfBase64.Substring(0, Math.Min(50, request.PdfBase64.Length)));
                // ✅ Supprimer le header "data:application/pdf;base64," si présent
                var base64 = request.PdfBase64;

                if (base64.Contains(","))
                {
                    base64 = base64.Substring(base64.IndexOf(",") + 1);
                }

                pdfBytes = Convert.FromBase64String(base64);
            }

            await _mailService.SendInvoiceAsync(
                request.ToEmail,
                request.Subject,
                request.Body,
                pdfBytes,
                request.FileName
            );

            return Ok(new { message = "Email envoyé avec succès !" });
        }
    }
}