using EarthOnYourDay;
using EarthOnYourDay.Services;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");
builder.Services.AddScoped(sp => new HttpClient { Timeout = TimeSpan.FromSeconds(20) });
builder.Services.AddScoped<EarthquakeService>();
await builder.Build().RunAsync();
