using Asp.Versioning;
using Dapper;
using ECom.Common.Persistence;
using ECom.Common.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Catalog.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/catalog/stats"), Authorize(Policy = Policies.StaffOrService)]
public class StatsController(IDbConnectionFactory conns) : ControllerBase
{
    /// <summary>Dapper multi-query for the Admin Dashboard.</summary>
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        using var c = await conns.OpenAsync();
        using var m = await ((System.Data.Common.DbConnection)c).QueryMultipleAsync(@"
            SELECT COUNT(*) AS Total, SUM(IsActive) AS Active FROM Products WHERE IsDeleted = 0;
            SELECT COUNT(*) FROM Categories WHERE IsDeleted = 0;
            SELECT COUNT(*) FROM Brands WHERE IsDeleted = 0;
            SELECT Id, Name, AverageRating, RatingCount FROM Products WHERE IsDeleted = 0 AND RatingCount > 0 ORDER BY AverageRating DESC, RatingCount DESC LIMIT 5;
            SELECT c.Name AS Category, COUNT(p.Id) AS Products FROM Categories c LEFT JOIN Products p ON p.CategoryId = c.Id AND p.IsDeleted = 0 WHERE c.IsDeleted = 0 GROUP BY c.Name ORDER BY Products DESC;");
        var t = await m.ReadFirstAsync<dynamic>();
        return Ok(new
        {
            totalProducts = (long)t.Total, activeProducts = (long)(t.Active ?? 0L), categories = await m.ReadFirstAsync<long>(), brands = await m.ReadFirstAsync<long>(),
            topRated = (await m.ReadAsync<dynamic>()).ToCamel(), productsPerCategory = (await m.ReadAsync<dynamic>()).ToCamel()
        });
    }
}
