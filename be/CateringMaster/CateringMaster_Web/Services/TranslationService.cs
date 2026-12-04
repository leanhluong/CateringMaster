using Microsoft.Extensions.Options;
using Newtonsoft.Json.Linq;
using static CateringMaster_Web.ViewModels.AzureTranslatorSettingsModel;
using System.Text;
using CateringMaster_Web.ViewModels;

namespace CateringMaster_Web.Services
{
    public interface ITranslationService
    {
        public string TranslateText(string text);
    }
    public class TranslationService : ITranslationService
    {
        private readonly IConfiguration _configuration;

        public TranslationService(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public string TranslateText(string text)
        {
            // Get configuration values
            string apiKey = _configuration["AzureTranslator:ApiKey"];
            string endpoint = _configuration["AzureTranslator:Endpoint"];
            string region = _configuration["AzureTranslator:Region"];

            if (string.IsNullOrEmpty(apiKey) || string.IsNullOrEmpty(endpoint) || string.IsNullOrEmpty(region))
            {
                throw new Exception("Missing Azure Translator API configuration.");
            }

            // Mặc định ngôn ngữ đích là tiếng Anh (en)
            string targetLanguage = "en";
            string route = $"/translate?api-version=3.0&to={targetLanguage}";

            using (HttpClient client = new HttpClient())
            {
                client.DefaultRequestHeaders.Add("Ocp-Apim-Subscription-Key", apiKey);
                client.DefaultRequestHeaders.Add("Ocp-Apim-Subscription-Region", region);

                var requestBody = new object[] { new { Text = text } };
                string requestBodyJson = Newtonsoft.Json.JsonConvert.SerializeObject(requestBody);

                // Chuyển sang đồng bộ bằng `.Result`
                HttpResponseMessage response = client.PostAsync(
                    endpoint + route,
                    new StringContent(requestBodyJson, Encoding.UTF8, "application/json")
                ).Result;

                if (response.IsSuccessStatusCode)
                {
                    // Đồng bộ hóa đọc kết quả
                    string responseContent = response.Content.ReadAsStringAsync().Result;
                    JArray result = JArray.Parse(responseContent);
                    return result[0]["translations"][0]["text"].ToString();
                }
                else
                {
                    // Xử lý lỗi nếu có
                    throw new Exception($"Lỗi khi gọi API: {response.StatusCode}, {response.Content.ReadAsStringAsync().Result}");
                }
            }
        }
    }
}
