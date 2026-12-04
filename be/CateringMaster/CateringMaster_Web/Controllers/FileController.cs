using CateringMaster_Web.Services;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CateringMaster_Web.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FileController : ControllerBase
    {
        private readonly IFileService _iFileService;
        public FileController(IFileService iFileService)
        {
            _iFileService = iFileService;
        }

        [HttpPost("UploadFile")]
        public Result UploadFile(List<IFormFile> file)
        {
            if (file == null) return "File đầu vào null".ToResultError();
            string msg = _iFileService.UploadListFileCloudinary(file, out List<string> url);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return url.ToResultOk();
        }

        [HttpPost("UploadFileCloudinary")]
        public Result UploadFile(IFormFile file)
        {
            if (file == null) return "File đầu vào null".ToResultError();
            string msg = _iFileService.UploadFileCloudinary(file, out string url);
            if (msg.Length > 0) return Log.ProcessError(msg).ToResultError();
            return url.ToResultOk();
        }

        [HttpPost("UploadImagePost")]
        public IActionResult UploadImagePost(IFormFile upload)
        {
            if (upload == null) return BadRequest(new { uploaded = false, error = new { message = "File đầu vào null" } });
            try
            {
                string msg = _iFileService.UploadFileCloudinary(upload, out string url);
                if (msg.Length > 0) return BadRequest(new { uploaded = false, error = new { message = "Cannot Upload upload" } });
                return Ok(new { uploaded = true, url });
            }
            catch (Exception ex)
            {
                return BadRequest(new { uploaded = false, error = ex.Message });
            }
        }
    }
}
