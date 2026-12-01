# Earth on Your Day

Blazor WebAssembly project for CA3. Shows earthquakes for a selected date using the [USGS API](https://earthquake.usgs.gov/fdsnws/event/1/).

[Live app](https://muha126.github.io/Soft_Arch_ca3/)

## Run

Requires .NET 10 SDK.

```powershell
dotnet run --project EarthOnYourDay
```

Open http://localhost:5099.

## Tests

Requires Node.js 22 and pnpm 11.25.0.

```powershell
dotnet build -c Release
pnpm install
pnpm exec playwright install chromium
pnpm test
```

GitHub Actions runs the tests and deploys to GitHub Pages.
