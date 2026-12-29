import { Env } from "./types";
import { Database } from "./db";
import { handleRegister } from "./register";
import { handleTelemetry } from "./telemetry";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization"
        }
      });
    }

    const withCors = (response: Response): Response => {
      const headers = new Headers(response.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    };

    try {
      if (path === "/api/register" || path === "/register") {
        return withCors(await handleRegister(request, env));
      }

      if (path === "/api/data" || path === "/data") {
        return withCors(await handleTelemetry(request, env));
      }

      if (path === "/api/stations") {
        const stations = await new Database(env).listStations();
        return withCors(jsonResponse(stations, 200, "no-cache"));
      }

      if (path === "/api/history") {
        const stationId = url.searchParams.get("station_id")?.trim();
        const days = Math.min(
          365,
          Math.max(1, parseInt(url.searchParams.get("days") || "3", 10) || 3)
        );

        if (!stationId) {
          return withCors(jsonResponse({ error: "Missing required parameter: station_id" }, 400));
        }

        const db = new Database(env);
        const station = await db.getStation(stationId);
        if (!station) {
          return withCors(jsonResponse({ error: "Station not found" }, 404));
        }

        const measurements = await db.getHistory(stationId, days);
        return withCors(jsonResponse({ station, days, measurements }, 200, "no-cache"));
      }

      return withCors(jsonResponse({ error: "Not Found", path }, 404));
    } catch (error) {
      console.error("[Worker] Unhandled error:", error);
      return withCors(jsonResponse({ error: "Internal Server Error" }, 500));
    }
  }
};

function jsonResponse(
  body: unknown,
  status: number,
  cacheControl: string = "no-store"
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": cacheControl
    }
  });
}
