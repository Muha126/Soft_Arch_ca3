namespace EarthOnYourDay.Models;

public class Earthquake
{
    public string Id { get; set; } = "";
    public string Place { get; set; } = "Unknown location";
    public double? Magnitude { get; set; }
    public double? Depth { get; set; }
    public DateTimeOffset? Time { get; set; }
    public string? Url { get; set; }
}

public class EarthquakeResponse
{
    public List<EarthquakeFeature>? Features { get; set; }
}

public class EarthquakeFeature
{
    public string? Id { get; set; }
    public EarthquakeProperties? Properties { get; set; }
    public EarthquakeGeometry? Geometry { get; set; }
}

public class EarthquakeProperties
{
    public string? Place { get; set; }
    public double? Mag { get; set; }
    public long? Time { get; set; }
    public string? Url { get; set; }
}

public class EarthquakeGeometry
{
    public double[]? Coordinates { get; set; }
}
