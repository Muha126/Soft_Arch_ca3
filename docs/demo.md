# Video demo plan

Aim for 5–10 minutes and record the actual running application.

1. Introduce the idea and explain that this is a standalone Blazor WebAssembly app using the USGS Earthquake Catalog API.
2. Search a memorable date. Explain UTC, the magnitude threshold and the date range.
3. Show the summary cards, magnitude chart and table. Open a USGS event link.
4. Change the sorting and filter a location. Explain that cards and chart follow the filter.
5. Show invalid date validation. Show an error and retry by briefly switching the browser offline. Restore the connection afterwards.
6. Show the models, API service and Home page. Explain the JSON mapping and error handling.
7. Run the Playwright tests and show their results. Explain why the tests use fixed responses.
8. Show the GitHub commits, successful Actions workflow and deployed app. Finish with one possible future improvement, such as comparing two dates.
