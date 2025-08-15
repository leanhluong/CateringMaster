using AutoMapper;
using CateringMaster_Web.Models;

namespace CateringMaster_Web.Mapper
{
    public class PostMapper : Profile
    {
        public PostMapper()
        {
            CreateMap<PostInsertVM, Post>()
                .ForMember(dest => dest.PostID, opt => opt.MapFrom(src => Guid.NewGuid().ToString()))
                .ForMember(dest => dest.CreatedDate, opt => opt.MapFrom(src => DateTime.Now))
                ;
        }
    }
}
