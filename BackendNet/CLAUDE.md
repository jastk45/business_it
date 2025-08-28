# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a .NET 8 ASP.NET Core Web API project using minimal APIs. The project includes Swagger/OpenAPI documentation and is configured for development with both HTTP and HTTPS profiles.

## Development Commands

### Building and Running
- `dotnet build` - Build the project
- `dotnet run` - Run the application (defaults to HTTPS profile)
- `dotnet run --launch-profile http` - Run with HTTP profile only
- `dotnet watch run` - Run with hot reload during development

### Testing
- `dotnet test` - Run all tests (no tests currently configured)

### Other Useful Commands
- `dotnet clean` - Clean build artifacts
- `dotnet restore` - Restore NuGet packages

## Application Configuration

### Launch Settings
The application is configured to run on:
- HTTPS: https://localhost:7191 and http://localhost:5215
- HTTP only: http://localhost:5215
- Swagger UI is available at `/swagger` when running in development

### Project Structure
- `Program.cs` - Main application entry point with minimal API setup
- `BackendNet.csproj` - Project file targeting .NET 8
- `appsettings.json` / `appsettings.Development.json` - Configuration files
- `BackendNet.http` - HTTP client requests for testing the weather forecast endpoint

### Current API Endpoints
- `GET /weatherforecast` - Returns sample weather forecast data

## Architecture Notes

The project uses:
- .NET 8 with minimal APIs pattern
- Swagger/OpenAPI for API documentation
- Standard ASP.NET Core middleware pipeline
- Development-specific Swagger UI integration