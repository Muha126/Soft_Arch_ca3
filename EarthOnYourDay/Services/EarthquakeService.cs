using System.Globalization;
using System.Net.Http.Json;
using System.Text.Json;
using EarthOnYourDay.Models;

namespace EarthOnYourDay.Services;

public class EarthquakeService
{
    private readonly HttpClient http;

    public EarthquakeService(HttpClient http)
    {
        this.http = http;
    }

    public async Task<List<Earthquake>> GetEarthquakes(DateTime date)
    {
        var day = date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
            + $"?format=geojson&starttime={day}T00:00:00&endtime={day}T23:59:59.999"
            + "&minmagnitude=4&eventtype=earthquake&orderby=magnitude&limit=200";

        var response = await http.GetFromJsonAsync<EarthquakeResponse>(url);

        if (response?.Features == null)
        {
            throw new JsonException("Missing earthquake list.");
        }

        var earthquakes = new List<Earthquake>();

        foreach (var feature in response.Features)
        {
            var properties = feature.Properties;
            var coordinates = feature.Geometry?.Coordinates;

            if (properties == null)
            {
                continue;
            }

            var earthquake = new Earthquake
            {
                Id = feature.Id ?? "",
                Place = properties.Place ?? "Unknown location",
                Magnitude = properties.Mag,
                Url = properties.Url
            };

            if (coordinates != null && coordinates.Length >= 3)
            {
                earthquake.Depth = coordinates[2];
            }

            if (properties.Time.HasValue)
            {
                earthquake.Time = DateTimeOffset.FromUnixTimeMilliseconds(properties.Time.Value);
            }

            earthquakes.Add(earthquake);
        }

        return earthquakes;
    }
}
