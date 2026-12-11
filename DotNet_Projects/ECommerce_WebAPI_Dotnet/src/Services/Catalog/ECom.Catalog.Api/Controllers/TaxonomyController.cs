using Asp.Versioning;
using ECom.Catalog.Api.Application;
using ECom.Common.Security;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECom.Catalog.Api.Controllers;

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/categories")]
public class CategoriesController(IMediator m) : ControllerBase
{
    [HttpGet, AllowAnonymous, ResponseCache(Duration = 60)] public async Task<List<CategoryDto>> List(CancellationToken ct) => await m.Send(new ListCategoriesQuery(), ct);
    [HttpPost, Authorize(Policy = Policies.Staff)] public async Task<CategoryDto> Create(UpsertCategoryRequest r, CancellationToken ct) => await m.Send(new UpsertCategoryCommand(null, r), ct);
    [HttpPut("{id:guid}"), Authorize(Policy = Policies.Staff)] public async Task<CategoryDto> Update(Guid id, UpsertCategoryRequest r, CancellationToken ct) => await m.Send(new UpsertCategoryCommand(id, r), ct);
    [HttpDelete("{id:guid}"), Authorize(Policy = Policies.AdminOnly)] public async Task<IActionResult> Delete(Guid id, CancellationToken ct) => await m.Send(new DeleteCategoryCommand(id), ct) ? NoContent() : NotFound();
}

[ApiController, ApiVersion("1.0"), Route("api/v{version:apiVersion}/brands")]
public class BrandsController(IMediator m) : ControllerBase
{
    [HttpGet, AllowAnonymous, ResponseCache(Duration = 60)] public async Task<List<BrandDto>> List(CancellationToken ct) => await m.Send(new ListBrandsQuery(), ct);
    [HttpPost, Authorize(Policy = Policies.Staff)] public async Task<BrandDto> Create(UpsertBrandRequest r, CancellationToken ct) => await m.Send(new UpsertBrandCommand(null, r), ct);
    [HttpPut("{id:guid}"), Authorize(Policy = Policies.Staff)] public async Task<BrandDto> Update(Guid id, UpsertBrandRequest r, CancellationToken ct) => await m.Send(new UpsertBrandCommand(id, r), ct);
    [HttpDelete("{id:guid}"), Authorize(Policy = Policies.AdminOnly)] public async Task<IActionResult> Delete(Guid id, CancellationToken ct) => await m.Send(new DeleteBrandCommand(id), ct) ? NoContent() : NotFound();
}
