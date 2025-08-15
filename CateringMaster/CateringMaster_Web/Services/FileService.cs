
using CloudinaryDotNet.Actions;
using CloudinaryDotNet;
using Microsoft.Practices.EnterpriseLibrary.Data;
using CommonLBR.BaseCommon;
using Microsoft.IdentityModel.Tokens;

namespace CateringMaster_Web.Services
{
    public interface IFileService
    {
        string UploadFileCloudinary(IFormFile file, out string url);
        string UploadListFileCloudinary(List<IFormFile> file, out List<string> url);
    }
    public class FileService : IFileService
    {
        private readonly Cloudinary cloudinary;
        static private string AppSettingsCloudinaryKey = "Cloudinary";
        private static string FolderStore = "CateringMasterFile";

        public FileService()
        {
            cloudinary = new Cloudinary(Common.GetSettingWithDefault(AppSettingsCloudinaryKey, ""));
        }

        public string UploadFileCloudinary(IFormFile file, out string url)
        {
            url = "";
            try
            {
                var uploadParams = new ImageUploadParams()
                {
                    File = new FileDescription(file.FileName, file.OpenReadStream()),
                    Folder = FolderStore
                };
                var uploadResult = cloudinary.Upload(uploadParams);
                url = uploadResult.SecureUrl.ToString();
                if (string.IsNullOrEmpty(url)) return "Có lỗi xảy ra trong quá trình tải file.".ToMessageForUser();
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }

        public string UploadListFileCloudinary(List<IFormFile> file, out List<string> url)
        {
            url = new List<string>();
            try
            {
                foreach (var item in file)
                {
                    var uploadParams = new ImageUploadParams()
                    {
                        File = new FileDescription(item.FileName, item.OpenReadStream()),
                        Folder = FolderStore
                    };
                    var uploadResult = cloudinary.Upload(uploadParams);
                    url.Add(uploadResult.SecureUrl.ToString());
                    if (string.IsNullOrEmpty(uploadResult.SecureUrl.ToString())) return $"Có lỗi xảy ra trong quá trình tải file {item.FileName}".ToMessageForUser();
                }
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
            return "";
        }
    }
}
