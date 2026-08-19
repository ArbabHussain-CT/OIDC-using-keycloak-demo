# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["DotnetApi.csproj", "./"]
RUN dotnet restore "DotnetApi.csproj"
COPY . .
RUN dotnet build "DotnetApi.csproj" -c Release -o /app/build
RUN dotnet publish "DotnetApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime Stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS="http://+:6014"
EXPOSE 6014
ENTRYPOINT ["dotnet", "DotnetApi.dll"]
