using CateringMaster_Web.Mapper;
using CateringMaster_Web.Services;
using CateringMaster_Web.Services.Cronjob;
using Microsoft.AspNetCore.Mvc.Razor;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.Extensions.DependencyInjection;

namespace CateringMaster_Web.Configurations
{
    public static class ServicesConfiguration
    {
        public static void ConfigureServices(this IServiceCollection services)
        {
            services.AddScoped<IAuthenticate, AuthenticateService>();
            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<IMenuService, MenuService>();
            services.AddScoped<IRoleService, RoleService>();
            services.AddScoped<ICustomerService, CustomerService>();
            services.AddScoped<IFileService, FileService>();
            services.AddScoped<IIngredientService, IngredientService>();
            services.AddScoped<IOrderService, OrderService>();
            services.AddScoped<IMealShiftService, MealShiftService>();
            services.AddScoped<IMealTypeService, MealTypeService>();
            services.AddScoped<ISupplierService, SupplierService>();
            services.AddScoped<IPostService, PostService>();
            services.AddScoped<IMessageService, MessageService>();
            services.AddScoped<IGuestContactService, GuestContactService>();
            services.AddScoped<IRoomChatService, RoomChatService>();
            services.AddScoped<IFeedbackService, FeedbackService>();
            services.AddScoped<IDishService, DishService>();
            services.AddScoped<INotificationService, NotificationService>();
            services.AddScoped<IJobPostingService, JobPostingService>();
            services.AddScoped<ITranslationService, TranslationService>();
            services.AddScoped<ICommonService, CommonService>();

            services.AddAutoMapper(typeof(PostMapper).Assembly);

            services.AddSignalR();

            services.AddHostedService<MenuWorker>();
            services.AddHostedService<ContractWorker>();
        }
    }
}
