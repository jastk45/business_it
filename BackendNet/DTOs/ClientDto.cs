using System.ComponentModel.DataAnnotations;

namespace BackendNet.DTOs;

public record ClientDto(int Id, string ClientName, string Email);

public record CreateClientDto
{
    [Required(ErrorMessage = "Client name is required")]
    [StringLength(255, ErrorMessage = "Client name cannot exceed 255 characters")]
    public string ClientName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    [StringLength(255, ErrorMessage = "Email cannot exceed 255 characters")]
    public string Email { get; init; } = string.Empty;
}

public record UpdateClientDto
{
    [Required(ErrorMessage = "Client name is required")]
    [StringLength(255, ErrorMessage = "Client name cannot exceed 255 characters")]
    public string ClientName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    [StringLength(255, ErrorMessage = "Email cannot exceed 255 characters")]
    public string Email { get; init; } = string.Empty;
}