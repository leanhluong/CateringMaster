using CateringMaster_Web.Models;
using CateringMaster_Web.ViewModels;
using CateringMaster_Web.ViewModels.SupplierVM;
using CommonLBR.BaseCommon;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Drawing.Printing;
using System.Dynamic;

namespace CateringMaster_Web.Services
{
    public interface ISupplierService
    {
        string CreateSupllier(UserToken userToken, SupplierAddVM input);
        string GetListSupplier(UserToken userToken, bool? IsActive, int PageSize, int CurrentPage, string TextSearch, out dynamic result);

        string GetListSupplierForAssign(UserToken userToken, string textSearch, out List<SupplierAssignListVM> results);
        string UpdateSupplier(UserToken userToken, SupplierUpdate input);
        string GetSupplierDetail(string SupplierID, out Supplier results);
        string AddIngredientForSupplier(AddIngredientForSupplierVM input);
        string UpdateStatus(string SupplierID, bool IsActive);
        string DeleteSupplier(string SupplierID);

    }
    public class SupplierService : ISupplierService
    {
        public string CreateSupllier(UserToken userToken, SupplierAddVM input)
        {
            string msg = DBM.BulkCopy(new[] { new
            {
                SupplierID = Guid.NewGuid().ToString(),
                input.Fullname,
                input.PhoneNumber,
                input.Email,
                input.Address,
                CreatedDate = DateTime.Now,
                CreatedBy = userToken.UserID.ToString(),
                IngredientList = string.Join(";", input.IngredientList),
                IsActive = 0
            } }.ToDataTable(), "Supplier");
            if (msg.Length > 0) return msg;

            return "";
        }

        public string GetListSupplier(UserToken userToken, bool? IsActive, int PageSize, int CurrentPage, string TextSearch, out dynamic result)
        {

            result = new ExpandoObject();
            string msg = DBM.Paging("usp_Suppiler_GetList",
                new
                {
                    TextSearch,
                    IsActive,
                    CurrentPage,
                    PageSize
                },
               out int Total, out List<Supplier> supplierList);
            if (msg.Length > 0) return msg;
            result.Total = Total;
            result.supplier = supplierList;
            return "";
        }

        public string GetListSupplierForAssign(UserToken userToken, string textSearch, out List<SupplierAssignListVM> results)
        {
            results = new List<SupplierAssignListVM>();
            try
            {
                string msg = DBM.GetList("usp_Suppier_GetListForAssign", new { textSearch }, out results);
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string UpdateSupplier(UserToken userToken, SupplierUpdate input)
        {
            try
            {
                string msg = GetSupplierDetail(input.SupplierID, out Supplier results);
                if (msg.Length > 0) return msg;
                if (results == null) return "Supplier không tồn tại".ToMessageForUser();

                msg = DBM.BulkMerge(new[] { new {
                    input.SupplierID,
                    input.Fullname,
                    input.PhoneNumber, input.Email,
                    input.Address,
                    IngredientList = string.Join(";", input.IngredientList),
                } }.ToDataTable(), "Supplier");
                if (msg.Length > 0) return msg;

            }
            catch (Exception ex)
            {
                return ex.Message;
            }

            return "";
        }

        public string GetSupplierDetail(string SupplierID, out Supplier results)
        {
            string msg = DBM.GetOne("usp_Suppier_GetDetail", new { SupplierID }, out results);
            if (msg.Length > 0) return msg;

            return "";
        }

        public string AddIngredientForSupplier(AddIngredientForSupplierVM input)
        {
            DBM dbm = new DBM();
            string msg = "";

            // Duyệt qua từng item trong input
            foreach (var item in input.IngredientID)
            {
                var ID = Guid.NewGuid().ToString();
                msg = DBM.ZBulkCopy(dbm, new[]{ new
                {
                    ID,
                    input.SupplierID,
                    item.IngredientID
                } }.ToDataTable(), "p_Ingredient_Supplier");
                if (msg.Length > 0)
                {
                    dbm.RollBackTransac();
                    return msg;
                }
            }
            dbm.CommitTransac();
            return "";
        }

        public string UpdateStatus(string SupplierID, bool IsActive)
        {
            string msg = DBM.ZBulkMerge(new DBM(), new[] { new { SupplierID, IsActive } }.ToDataTable(), "Supplier");
            if (msg.Length > 0) return msg;
            return "";
        }

        public string DeleteSupplier(string SupplierID)
        {
            throw new NotImplementedException();
        }
    }
}
