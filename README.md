# Earth on Your Day

A small Blazor WebAssembly app for the individual CA3 project. Pick a birthday or another date and explore the earthquakes recorded on that day.

The app uses the [USGS Earthquake Catalog API](https://earthquake.usgs.gov/fdsnws/event/1/). No API key, account or database is needed. The date range is 1 January 1990 to yesterday, in UTC, with magnitude 4.0 and above. Up to 200 events are loaded. The page warns when this limit is reached.

## Features

- Search by date with input validation.
- Summary of event count, strongest magnitude and greatest depth.
- Filter by location and sort by magnitude, depth or time.
- Simple CSS bar chart and links to USGS event pages.
- Loading, empty, missing-data and error states with retry.
- Responsive layout for phones and desktop screens.

## Run

Install the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0), then run from the repository root:

```powershell
dotnet restore
dotnet run --project EarthOnYourDay
```

Open http://localhost:5099. This workspace also has a local SDK in `.tools/dotnet`. If `dotnet` is not on PATH, use `./.tools/dotnet/dotnet.exe` instead. The local SDK is ignored by Git.

## Tests

Install Node.js 22 and pnpm 11.25.0. The test runner starts the app automatically or uses it if it is already running on port 5099.

```powershell
dotnet build -c Release -warnaserror
pnpm install
pnpm exec playwright install chromium
pnpm test
```

E2E tests use Chromium and Playwright. They replace the API response with a small fixed JSON fixture, so they do not depend on USGS availability. The fixture is synthetic test data, not a historical record. The real app always calls USGS. Open `playwright-report/index.html` for the results.

Tests cover the query parameters, summary, table, chart, filtering, sorting, invalid dates, empty results, server errors and retry, invalid JSON, missing values, loading state, the result limit and mobile width.

## Deploy

1. Create an empty GitHub repository and push this project to its `main` branch.
2. In the repository, open Settings → Pages → Build and deployment → Source and choose GitHub Actions.
3. Run the Build test and deploy workflow, or push a change to `main`.
4. Open the published URL shown by the deployment job.

The workflow builds, runs E2E tests, publishes the app and deploys to GitHub Pages only if checks pass. Pull requests build and test without deployment. It sets the base path for a normal project repository and supports an `owner.github.io` repository too.

```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

## Structure

- `EarthOnYourDay/Pages/Home.razor` contains the page and its UI logic.
- `EarthOnYourDay/Services/EarthquakeService.cs` calls the API and maps the JSON.
- `EarthOnYourDay/Models/Earthquake.cs` contains the data classes.
- `tests` contains browser tests and the JSON fixture.
- `.github/workflows/deploy.yml` contains CI/CD.

## CA3 submission

The lecturer must approve the idea and API. Keep regular commits as you work. Submit a 2–3 page report with screenshots, deployed URL, test results, code quality metrics and repository URL, plus a 5–10 minute video of the running app. See `docs/report.md` and `docs/demo.md` for the write-up and recording plan.
