using kidzoolink.data;
using kidzoolink.models.entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
[ApiController]
[Route("api/[controller]")]

public class ClientController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ClientController(ApplicationDbContext context)
    {
        _context = context;
    }


    [HttpGet]
    public async Task<IActionResult> GetAllclients()
    {
        var Clients = await _context.Clients
            
            .ToListAsync();

        return Ok(Clients);
    }

    // GET: api/Client/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<Client>> GetClient(Guid id)
    {
        var client = await _context.Clients.FindAsync(id);

        if (client == null)
            return NotFound();

        return client;
    }


    // POST: api/Client
    //[HttpPost("addClients")]
    //public async Task<IActionResult> PostClients([FromBody] List<Client> clients)
    //{
    //    if (clients == null || !clients.Any())
    //    {
    //        return BadRequest(new { message = "La liste des clients est vide ou invalide." });
    //    }

    //    foreach (var client in clients)
    //    {
    //        // 🔒 Vérifie que le rôle est bien "Etablissement"
    //        if (client.role != role.Establishment)
    //        {
    //            return BadRequest(new { message = $"Le client {client.Name} n'a pas le rôle 'Etablissement'." });
    //        }

    //        client.Id = Guid.NewGuid(); // Génére un ID unique pour chaque client
    //                                    // Si l'adresse est incluse
    //        if (client.Adresses != null)
    //        {
    //            client.Adresses.Id = Guid.NewGuid();
    //            client.Adresses.Id = client.Id; // FK
    //        }

    //        // Si ForgetPassword est inclus
    //        if (client.forgetPassword != null)
    //        {
    //            client.forgetPassword.Id = Guid.NewGuid();
    //            client.forgetPassword.Id = client.Id; // FK
    //        }

    //        // Si VerifiedEmail est inclus
    //        if (client.VerifiedEmail != null)
    //        {
    //            client.VerifiedEmail.Id = Guid.NewGuid();
    //            client.VerifiedEmail.Id = client.Id; // FK
    //        }
    //        _context.Clients.Add(client);
    //    }

    //    try
    //    {
    //        await _context.SaveChangesAsync();
    //        return Ok(new
    //        {
    //            message = $"{clients.Count} clients ajoutés avec succès",
    //            clientIds = clients.Select(c => c.Id).ToList()
    //        });
    //    }
    //    catch (DbUpdateException ex)
    //    {
    //        return StatusCode(500, new
    //        {
    //            message = "Erreur lors de l'ajout des clients",
    //            detail = ex.InnerException?.Message
    //        });
    //    }
    //}

    [HttpPost("addClients")]
    public async Task<IActionResult> PostClients([FromBody] List<Client> clients)
    {
        if (clients == null || !clients.Any())
        {
            return BadRequest(new { message = "La liste des clients est vide ou invalide." });
        }

        foreach (var client in clients)
        {
            // Vérifie que le rôle est bien "Etablissement"
            if (client.role != role.Establishment)
            {
                return BadRequest(new { message = $"Le client {client.Name} n'a pas le rôle 'Etablissement'." });
            }

            client.Id = Guid.NewGuid();
            // Adresse optionnelle
            if (client.Adresses != null)
            {
                client.Adresses.Id = Guid.NewGuid();
                client.Adresses.userId = client.Id; // FK
            }

            // VerifiedEmail optionnel
            if (client.VerifiedEmail != null)
            {
                client.VerifiedEmail.Id = Guid.NewGuid();
                client.VerifiedEmail.userId = client.Id;
            }

            // ForgetPassword optionnel
            if (client.forgetPassword != null)
            {
                client.forgetPassword.Id = Guid.NewGuid();
                client.forgetPassword.userId = client.Id;
            }


            _context.Clients.Add(client);
        }

        try
        {
            await _context.SaveChangesAsync();
            return Ok(new
            {
                message = $"{clients.Count} clients ajoutés avec succès",
                clientIds = clients.Select(c => c.Id).ToList()
            });
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, new
            {
                message = "Erreur lors de l'ajout des clients",
                detail = ex.InnerException?.Message
            });
        }
    }



    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateClient(Guid id, [FromBody] Client updatedClient)
    {
        var existingClient = await _context.Clients.FindAsync(id);
        if (existingClient == null)
            return NotFound(new { message = "Client non trouvé" });

        // Empêcher la modification du rôle si l’ancien est Etablissement
        if (existingClient.role !=role.Establishment)
        {
            existingClient.role = updatedClient.role;
        }

        // Mise à jour des autres champs
        existingClient.Name = updatedClient.Name;
        existingClient.Email = updatedClient.Email;
        existingClient.Adresse = updatedClient.Adresse;
        existingClient.matriclule_fiscal = updatedClient.matriclule_fiscal;

        try
        {
            await _context.SaveChangesAsync();
            return Ok(new { message = "Client mis à jour avec succès" });
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, new { message = "Erreur lors de la mise à jour", detail = ex.Message });
        }
    }


    // DELETE: api/Client/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteClient(Guid id)
    {
        var client = await _context.Clients.FindAsync(id);
        if (client == null)
            return NotFound(new { message = "Client non trouvé" });

        // 🔁 Supprimer les ForgetPasswords liés
        var forgets = _context.forgetPasswords.Where(f => f.userId == id);
        _context.forgetPasswords.RemoveRange(forgets);

        // 🔁 Supprimer les verifiedEmails liés
        var emails = _context.verifiedEmails.Where(v => v.userId == id);
        _context.verifiedEmails.RemoveRange(emails);

        // 🔁 Supprimer les adresses liées
        var adresses = _context.adresses.Where(a => a.userId == id);
        _context.adresses.RemoveRange(adresses);

        // 🔁 (Optionnel) Supprimer d'autres entités liées...

        // ❌ Supprimer le client à la fin
        _context.Clients.Remove(client);

        try
        {
            await _context.SaveChangesAsync();
            return Ok(new { message = "Client supprimé avec succès" });
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, new
            {
                message = "Erreur lors de la suppression",
                detail = ex.InnerException?.Message
            });
        }
    }
    private bool ClientExists(Guid id)
    {
        return _context.Clients.Any(e => e.Id == id);
    }
}
