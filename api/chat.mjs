export default {
  async fetch(request) {
    const origin = "https://ritikshakyaji865-hub.github.io";

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers }
      );
    }

    try {
      const { message } = await request.json();

      if (!message || typeof message !== "string") {
        return Response.json(
          { error: "Message is required" },
          { status: 400, headers }
        );
      }

      if (message.length > 8000) {
        return Response.json(
          { error: "Message too long" },
          { status: 400, headers }
        );
      }

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return Response.json(
          { error: "AI API key is not configured" },
          { status: 500, headers }
        );
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: message }]
            }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: "AI provider request failed" },
          { status: 502, headers }
        );
      }

      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "No response generated.";

      return Response.json({ reply }, { headers });

    } catch (error) {
      return Response.json(
        { error: "Something went wrong" },
        { status: 500, headers }
      );
    }
  }
};
