module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Database configuration is missing." });
  }

  const { name, phone, course, message = "" } = req.body || {};

  const clean = {
    name: typeof name === "string" ? name.trim() : "",
    phone: typeof phone === "string" ? phone.trim() : "",
    course: typeof course === "string" ? course.trim() : "",
    message: typeof message === "string" ? message.trim() : ""
  };

  if (clean.name.length < 2 || clean.name.length > 80) {
    return res.status(400).json({ error: "Please enter a name between 2 and 80 characters." });
  }

  if (!/^[+0-9()\-\s]{7,18}$/.test(clean.phone)) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }

  if (clean.course.length < 2 || clean.course.length > 80) {
    return res.status(400).json({ error: "Please select a course." });
  }

  if (clean.message.length > 500) {
    return res.status(400).json({ error: "Message must be 500 characters or fewer." });
  }

  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/enquiries`,
      {
        method: "POST",
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal"
        },
        body: JSON.stringify(clean)
      }
    );

    if (!response.ok) {
      console.error("Supabase insert failed:", response.status, await response.text());
      return res.status(500).json({ error: "Unable to save your enquiry. Please try again." });
    }

    return res.status(201).json({ success: true });
  } catch (error) {
    console.error("Enquiry API error:", error.message);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
};
