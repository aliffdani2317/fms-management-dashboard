export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const year = Number(url.searchParams.get("year"));
  const month = Number(url.searchParams.get("month"));
  if (!Number.isInteger(year) || year < 2020 || year > 2040 || !Number.isInteger(month) || month < 1 || month > 12)
    return Response.json({ error: "Invalid reporting period." }, { status: 400 });
  if (!env.FMS_HUB_URL || !env.FMS_HUB_TOKEN)
    return Response.json({ error: "FMS backend is not configured." }, { status: 503 });
  try {
    const upstream = await fetch(env.FMS_HUB_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dashboard", year, month, token: env.FMS_HUB_TOKEN })
    });
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); }
    catch { throw new Error("Central Data Hub returned non-JSON. Check Web App deployment access."); }
    return Response.json(data, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    return Response.json({ error: error.message || "Unable to reach Central Data Hub." }, { status: 502 });
  }
}
