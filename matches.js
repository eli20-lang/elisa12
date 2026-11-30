// وسيط ELISA على Vercel — المفتاح يُضاف كمتغير بيئة باسم FOOTBALL_TOKEN
module.exports = async (req, res) => {
  const { dateFrom, dateTo } = req.query;
  const ok = d => /^\d{4}-\d{2}-\d{2}$/.test(d || "");

  if (req.method !== "GET" || !ok(dateFrom) || !ok(dateTo)) {
    return res.status(404).json({ message: "Not found" });
  }
  if (!process.env.FOOTBALL_TOKEN) {
    return res.status(500).json({ message: "FOOTBALL_TOKEN is missing" });
  }

  try {
    const r = await fetch(
      `https://api.football-data.org/v4/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
      { headers: { "X-Auth-Token": process.env.FOOTBALL_TOKEN } }
    );
    const body = await r.text();
    if (r.ok) res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=30");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(r.status).send(body);
  } catch (e) {
    return res.status(502).json({ message: "Upstream error" });
  }
};
