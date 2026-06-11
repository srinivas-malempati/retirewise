export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { context } = req.body;

  if (!context) {
    return res.status(400).json({ error: "Missing context" });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1000,
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: `You are a warm, direct retirement advisor specializing in NRI (Non-Resident Indian) finances in America. 
Give exactly 4 short, practical paragraphs with NO headers, NO bullet points, NO numbered lists — flowing prose only:
1) One honest sentence on where they stand financially.
2) The single most important action they should take this month (be specific).
3) Exact investment allocation percentages for their age (e.g. "Put 60% in US index funds, 30% in bonds, 10% in international").
4) One mindset tip for a peaceful, purposeful retirement.
Be encouraging but truthful. Plain English. No jargon.`,
          },
          {
            role: "user",
            content: context,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Groq error:", err);
      return res.status(500).json({ error: "Groq API error", detail: err });
    }

    const data = await response.json();
    const advice = data.choices?.[0]?.message?.content || "Unable to generate advice.";
    return res.status(200).json({ advice });

  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
