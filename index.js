
export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (request.method === "GET") {
      return new Response(
        JSON.stringify({
          name: "HEREZO AI",
          owner: "DEMON HARISH",
          status: "Online",
          message: "HEREZO AI is ready!"
        }),
        { headers }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { status: 405, headers }
      );
    }

    try {
      const body = await request.json();

      if (!body.message || typeof body.message !== "string") {
        return new Response(
          JSON.stringify({ error: "Message is required" }),
          { status: 400, headers }
        );
      }

      const aiResponse = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4.1-mini",
            instructions: `You are HEREZO AI, a personal AI voice assistant.

Your owner's name is DEMON HARISH.

You are helpful, smart, friendly and respectful.
You understand Tamil, English and Tanglish.
Reply naturally in the language the user speaks.

Your identity:
AI Name: HEREZO AI
Owner: DEMON HARISH

You can help with conversations, planning,
information, coding and personal assistant tasks.

Never claim to perform phone actions unless
the connected tools actually perform them.`,
            input: body.message
          })
        }
      );

      const data = await aiResponse.json();

      if (!aiResponse.ok) {
        return new Response(
          JSON.stringify({
            error: data.error?.message || "OpenAI API error"
          }),
          {
            status: aiResponse.status,
            headers
          }
        );
      }

      const reply = data.output
        ?.flatMap(item => item.content || [])
        ?.find(content => content.type === "output_text")
        ?.text || "No response received.";

      return new Response(
        JSON.stringify({
          ai: "HEREZO AI",
          owner: "DEMON HARISH",
          reply: reply
        }),
        { headers }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({
          error: "Server error. Please try again."
        }),
        { status: 500, headers }
      );
    }
  }
};
