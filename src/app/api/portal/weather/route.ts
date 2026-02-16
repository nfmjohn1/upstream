import { NextRequest, NextResponse } from "next/server";

interface ForecastDay {
  date: string;
  temp_high: number;
  temp_low: number;
  condition: string;
  icon: string;
}

export async function GET(request: NextRequest) {
  const location = request.nextUrl.searchParams.get("location");

  if (!location) {
    return NextResponse.json(
      { error: "Location is required" },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Weather service not configured" },
      { status: 503 },
    );
  }

  try {
    // Geocode location
    const geoRes = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${apiKey}`,
      { next: { revalidate: 86400 } }, // cache geocode for 24h
    );
    const geoData = await geoRes.json();

    if (!geoData.length) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 },
      );
    }

    const { lat, lon } = geoData[0];

    // Fetch 5-day forecast (3-hour intervals)
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${apiKey}`,
      { next: { revalidate: 3600 } }, // cache for 1 hour
    );
    const forecastData = await forecastRes.json();

    if (!forecastData.list) {
      return NextResponse.json(
        { error: "Could not fetch forecast" },
        { status: 500 },
      );
    }

    // Aggregate 3-hour intervals into daily forecasts
    const dailyMap = new Map<
      string,
      { temps: number[]; conditions: Map<string, number>; icons: Map<string, number> }
    >();

    for (const item of forecastData.list) {
      const date = item.dt_txt.split(" ")[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { temps: [], conditions: new Map(), icons: new Map() });
      }
      const day = dailyMap.get(date)!;
      day.temps.push(item.main.temp);

      const condition = item.weather[0].main;
      day.conditions.set(condition, (day.conditions.get(condition) ?? 0) + 1);

      const icon = item.weather[0].icon.replace("n", "d"); // normalize to day icons
      day.icons.set(icon, (day.icons.get(icon) ?? 0) + 1);
    }

    const forecast: ForecastDay[] = [];
    for (const [date, day] of dailyMap) {
      if (forecast.length >= 5) break;

      // Most common condition and icon
      const condition = [...day.conditions.entries()].sort(
        (a, b) => b[1] - a[1],
      )[0][0];
      const icon = [...day.icons.entries()].sort((a, b) => b[1] - a[1])[0][0];

      forecast.push({
        date,
        temp_high: Math.round(Math.max(...day.temps)),
        temp_low: Math.round(Math.min(...day.temps)),
        condition,
        icon,
      });
    }

    return NextResponse.json({ forecast });
  } catch {
    return NextResponse.json(
      { error: "Weather service unavailable" },
      { status: 503 },
    );
  }
}
