using System.ComponentModel.DataAnnotations;

namespace BackendNet.DTOs;

public record ServiceDto(int Id, string ServiceName, string Description);

public record CreateServiceDto
{
    [Required(ErrorMessage = "Service name is required")]
    [StringLength(255, ErrorMessage = "Service name cannot exceed 255 characters")]
    public string ServiceName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, ErrorMessage = "Description cannot exceed 255 characters")]
    public string Description { get; init; } = string.Empty;
}

public record UpdateServiceDto
{
    [Required(ErrorMessage = "Service name is required")]
    [StringLength(255, ErrorMessage = "Service name cannot exceed 255 characters")]
    public string ServiceName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, ErrorMessage = "Description cannot exceed 255 characters")]
    public string Description { get; init; } = string.Empty;
}