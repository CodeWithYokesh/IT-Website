module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const adminKey = process.env.ADMIN_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!adminKey || !supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Server configuration is missing." });
  }

  if (req.headers["x-admin-key"] !== adminKey) {
    return res.status(401).json({ error: "Unauthorized." });
  }

  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/enquiries?select=id,name,phone,course,message,created_at&order=id.desc`,
      {
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`
        }
      }
    );

    if (!response.ok) {
      console.error("Supabase read failed:", response.status, await response.text());
      return res.status(500).json({ error: "Unable to retrieve enquiries." });
    }

    const rows = await response.json();
    const columns = ["id", "name", "phone", "course", "message", "created_at"];

    const escapeCsv = value => {
      let text = String(value ?? "");
      if (/^[\s]*[=+\-@\t\r]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };

    const csv = [
      columns.join(","),
      ...rows.map(row => columns.map(column => escapeCsv(row[column])).join(","))
    ].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="balaji-it-enquiries.csv"');
    return res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    console.error("Admin API error:", error.message);
    return res.status(500).json({ error: "Unable to download enquiries." });
  }
};
