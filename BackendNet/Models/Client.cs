using System.ComponentModel.DataAnnotations;

namespace BackendNet.Models;

public class Client
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(255)]
    public string ClientName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(255)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}