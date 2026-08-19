using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CorporateSso.DotnetApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "employee,manager")]
    public IActionResult GetGeneralReports()
    {
        var username = User.Identity?.Name;
        return Ok(new[]
        {
            new { Id = 1, Title = "Quarterly Learning Completion", Author = username, Classification = "Internal" },
            new { Id = 2, Title = "Helpdesk Resolution Metrics", Author = username, Classification = "Internal" }
        });
    }

    [HttpGet("financial")]
    [Authorize(Roles = "manager")]
    public IActionResult GetFinancialAuditReport()
    {
        var username = User.Identity?.Name;
        return Ok(new
        {
            ReportId = "FIN-2026-Q1",
            Title = "Executive Financial Audit & Budget Allocation",
            GeneratedBy = username,
            Status = "Approved",
            Confidentiality = "Restricted (Manager Only)"
        });
    }
}
