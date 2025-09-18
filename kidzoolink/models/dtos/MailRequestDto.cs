namespace kidzoolink.models.dtos
{
    public class MailRequestDto
    {
        public string ToEmail { get; set; } = string.Empty;
        public string Subject { get; set; } = string.Empty;
        public string Body { get; set; } = string.Empty;

        // Le PDF en base64 depuis Angular → on le convertira en byte[] dans le contrôleur
        public string? PdfBase64 { get; set; }

        public string FileName { get; set; } = "facture.pdf";
    }
}
