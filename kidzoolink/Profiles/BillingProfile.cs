//using AutoMapper;
//using kidzoolink.models.dtos;
//using kidzoolink.models.entities;

//namespace kidzoolink.Profiles;

//public class BillingProfile : Profile
//{
//    public BillingProfile()
//    {
//        // Invoice ↔ DTO
//        CreateMap<InvoiceCreateDto, Invoice>()
//            .ForMember(dest => dest.AmountInclTax,
//                       opt => opt.MapFrom(src => src.AmountExclTax - src.Discount));

//        CreateMap<InvoiceLineDto, InvoiceLine>();
//        CreateMap<PaymentCreateDto, Payment>();

//        // Read
//        CreateMap<Invoice, InvoiceReadDto>()
//            .ForMember(dest => dest.Status,
//                       opt => opt.MapFrom(src => src.Status.ToString()));
//        CreateMap<InvoiceLine, InvoiceLineDto>();
//        CreateMap<Payment, PaymentCreateDto>();
//    }
//}
