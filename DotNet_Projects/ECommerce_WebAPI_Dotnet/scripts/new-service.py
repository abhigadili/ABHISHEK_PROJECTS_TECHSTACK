#!/usr/bin/env python3
"""Developer helper: scaffolds csproj/appsettings/launchSettings for a microservice (used once while generating the solution)."""
import sys, os, json
name, port, db = sys.argv[1], int(sys.argv[2]), sys.argv[3]
extra = sys.argv[4:]  # extra: newtonsoft, client:<id>:<secret>
root = os.path.join("src","Services",name,f"ECom.{name}.Api")
os.makedirs(os.path.join(root,"Properties"), exist_ok=True)
extra_pkgs = ""
if "newtonsoft" in extra:
    extra_pkgs = '    <PackageReference Include="Microsoft.AspNetCore.Mvc.NewtonsoftJson" />\n    <PackageReference Include="Microsoft.AspNetCore.JsonPatch" />\n    <PackageReference Include="Mapster" />\n'
open(os.path.join(root,f"ECom.{name}.Api.csproj"),"w").write(f'''<Project Sdk="Microsoft.NET.Sdk.Web">
  <ItemGroup>
{extra_pkgs}    <PackageReference Include="Microsoft.EntityFrameworkCore.Design"><PrivateAssets>all</PrivateAssets></PackageReference>
    <ProjectReference Include="..\\..\\..\\BuildingBlocks\\ECom.Common\\ECom.Common.csproj" />
    <ProjectReference Include="..\\..\\..\\BuildingBlocks\\ECom.Messaging\\ECom.Messaging.csproj" />
  </ItemGroup>
</Project>
''')
cfg = {
 "Service": {"Name": name.lower()},
 "Urls": f"http://localhost:{port}",
 "ConnectionStrings": {"Default": f"Server=127.0.0.1;Port=3306;Database={db};User ID=${{MYSQL_USER}};Password=${{MYSQL_PASSWORD}};AllowUserVariables=true"},
 "Auth": {"Authority": "http://localhost:26101"},
 "Redis": {"Configuration": "localhost:26379"},
 "Kafka": {"BootstrapServers": "localhost:26092"},
 "RabbitMq": {"Host": "localhost", "Port": "26672", "User": "guest", "Password": "guest"},
 "Messaging": {"Enabled": True},
 "Services": {"Catalog": {"Url": "http://localhost:26103"}, "Order": {"Url": "http://localhost:26106"}, "Cart": {"Url": "http://localhost:26105"}},
 "Serilog": {"MinimumLevel": {"Default": "Information", "Override": {"Microsoft": "Warning", "System": "Warning", "Microsoft.EntityFrameworkCore": "Warning"}}},
 "AllowedHosts": "*"
}
for e in extra:
    if e.startswith("client:"):
        _, cid, sec = e.split(":"); cfg["Auth"]["ClientId"]=cid; cfg["Auth"]["ClientSecret"]=sec
json.dump(cfg, open(os.path.join(root,"appsettings.json"),"w"), indent=2)
json.dump({"profiles":{"http":{"commandName":"Project","applicationUrl":f"http://localhost:{port}","environmentVariables":{"ASPNETCORE_ENVIRONMENT":"Development"}}}}, open(os.path.join(root,"Properties","launchSettings.json"),"w"), indent=2)
print("scaffolded", root)
