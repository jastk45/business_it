using System.ComponentModel.DataAnnotations;

namespace BackendNet.Models;

public class Service
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(255)]
    public string ServiceName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(255)]
    public string Description { get; set; } = string.Empty;
}