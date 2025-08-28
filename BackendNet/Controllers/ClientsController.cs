using BackendNet.DTOs;
using BackendNet.Models;
using BackendNet.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace BackendNet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientsController : ControllerBase
{
    private readonly IClientRepository _clientRepository;

    public ClientsController(IClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }

    /// <summary>
    /// Get all clients
    /// </summary>
    /// <returns>List of clients</returns>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClientDto>>> GetClients()
    {
        var clients = await _clientRepository.GetAllAsync();
        var clientDtos = clients.Select(c => new ClientDto(c.Id, c.ClientName, c.Email));
        return Ok(clientDtos);
    }

    /// <summary>
    /// Get a specific client by ID
    /// </summary>
    /// <param name="id">Client ID</param>
    /// <returns>Client details</returns>
    [HttpGet("{id}")]
    public async Task<ActionResult<ClientDto>> GetClient(int id)
    {
        var client = await _clientRepository.GetByIdAsync(id);
        if (client == null)
        {
            return NotFound($"Client with ID {id} not found.");
        }

        var clientDto = new ClientDto(client.Id, client.ClientName, client.Email);
        return Ok(clientDto);
    }

    /// <summary>
    /// Create a new client
    /// </summary>
    /// <param name="createClientDto">Client data</param>
    /// <returns>Created client</returns>
    [HttpPost]
    public async Task<ActionResult<ClientDto>> CreateClient(CreateClientDto createClientDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if email already exists
        if (await _clientRepository.EmailExistsAsync(createClientDto.Email))
        {
            return Conflict($"A client with email '{createClientDto.Email}' already exists.");
        }

        var client = new Client
        {
            ClientName = createClientDto.ClientName,
            Email = createClientDto.Email
        };

        var createdClient = await _clientRepository.CreateAsync(client);
        var clientDto = new ClientDto(createdClient.Id, createdClient.ClientName, createdClient.Email);

        return CreatedAtAction(nameof(GetClient), new { id = createdClient.Id }, clientDto);
    }

    /// <summary>
    /// Update an existing client
    /// </summary>
    /// <param name="id">Client ID</param>
    /// <param name="updateClientDto">Updated client data</param>
    /// <returns>Updated client</returns>
    [HttpPut("{id}")]
    public async Task<ActionResult<ClientDto>> UpdateClient(int id, UpdateClientDto updateClientDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if client exists
        if (!await _clientRepository.ExistsAsync(id))
        {
            return NotFound($"Client with ID {id} not found.");
        }

        // Check if email already exists for another client
        var existingClientWithEmail = await _clientRepository.GetByEmailAsync(updateClientDto.Email);
        if (existingClientWithEmail != null && existingClientWithEmail.Id != id)
        {
            return Conflict($"A client with email '{updateClientDto.Email}' already exists.");
        }

        var client = new Client
        {
            ClientName = updateClientDto.ClientName,
            Email = updateClientDto.Email
        };

        var updatedClient = await _clientRepository.UpdateAsync(id, client);
        if (updatedClient == null)
        {
            return NotFound($"Client with ID {id} not found.");
        }

        var clientDto = new ClientDto(updatedClient.Id, updatedClient.ClientName, updatedClient.Email);
        return Ok(clientDto);
    }

    /// <summary>
    /// Delete a client
    /// </summary>
    /// <param name="id">Client ID</param>
    /// <returns>No content if successful</returns>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteClient(int id)
    {
        var deleted = await _clientRepository.DeleteAsync(id);
        if (!deleted)
        {
            return NotFound($"Client with ID {id} not found.");
        }

        return NoContent();
    }
}