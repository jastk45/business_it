using BackendNet.DTOs;
using BackendNet.Models;
using BackendNet.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace BackendNet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    private readonly IServiceRepository _serviceRepository;

    public ServicesController(IServiceRepository serviceRepository)
    {
        _serviceRepository = serviceRepository;
    }

    /// <summary>
    /// Get all services
    /// </summary>
    /// <returns>List of services</returns>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServiceDto>>> GetServices()
    {
        var services = await _serviceRepository.GetAllAsync();
        var serviceDtos = services.Select(s => new ServiceDto(s.Id, s.ServiceName, s.Description));
        return Ok(serviceDtos);
    }

    /// <summary>
    /// Get a specific service by ID
    /// </summary>
    /// <param name="id">Service ID</param>
    /// <returns>Service details</returns>
    [HttpGet("{id}")]
    public async Task<ActionResult<ServiceDto>> GetService(int id)
    {
        var service = await _serviceRepository.GetByIdAsync(id);
        if (service == null)
        {
            return NotFound($"Service with ID {id} not found.");
        }

        var serviceDto = new ServiceDto(service.Id, service.ServiceName, service.Description);
        return Ok(serviceDto);
    }

    /// <summary>
    /// Create a new service
    /// </summary>
    /// <param name="createServiceDto">Service data</param>
    /// <returns>Created service</returns>
    [HttpPost]
    public async Task<ActionResult<ServiceDto>> CreateService(CreateServiceDto createServiceDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var service = new Service
        {
            ServiceName = createServiceDto.ServiceName,
            Description = createServiceDto.Description
        };

        var createdService = await _serviceRepository.CreateAsync(service);
        var serviceDto = new ServiceDto(createdService.Id, createdService.ServiceName, createdService.Description);

        return CreatedAtAction(nameof(GetService), new { id = createdService.Id }, serviceDto);
    }

    /// <summary>
    /// Update an existing service
    /// </summary>
    /// <param name="id">Service ID</param>
    /// <param name="updateServiceDto">Updated service data</param>
    /// <returns>Updated service</returns>
    [HttpPut("{id}")]
    public async Task<ActionResult<ServiceDto>> UpdateService(int id, UpdateServiceDto updateServiceDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if service exists
        if (!await _serviceRepository.ExistsAsync(id))
        {
            return NotFound($"Service with ID {id} not found.");
        }

        var service = new Service
        {
            ServiceName = updateServiceDto.ServiceName,
            Description = updateServiceDto.Description
        };

        var updatedService = await _serviceRepository.UpdateAsync(id, service);
        if (updatedService == null)
        {
            return NotFound($"Service with ID {id} not found.");
        }

        var serviceDto = new ServiceDto(updatedService.Id, updatedService.ServiceName, updatedService.Description);
        return Ok(serviceDto);
    }

    /// <summary>
    /// Delete a service
    /// </summary>
    /// <param name="id">Service ID</param>
    /// <returns>No content if successful</returns>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteService(int id)
    {
        var deleted = await _serviceRepository.DeleteAsync(id);
        if (!deleted)
        {
            return NotFound($"Service with ID {id} not found.");
        }

        return NoContent();
    }
}