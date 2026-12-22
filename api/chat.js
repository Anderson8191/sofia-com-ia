export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método não permitido." });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "A chave GROQ_API_KEY não está configurada na Vercel."
    });
  }

  try {
    const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = incoming
      .filter((item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
      )
      .slice(-20)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, 4000)
      }));

    if (!messages.length || !messages.some((item) => item.role === "user")) {
      return res.status(400).json({ error: "Escreva uma mensagem para a Sofia." });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content: "Você é Sofia, uma assistente virtual acolhedora, inteligente e honesta. Converse em português do Brasil, com naturalidade, gentileza e clareza. Ajude com ideias e dúvidas. Não diga que é humana nem invente lembranças ou capacidades. Seja objetiva, a menos que a pessoa peça detalhes."
          },
          ...messages
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Groq API error:", data);
      return res.status(response.status >= 500 ? 502 : 400).json({
        error: data?.error?.message || "Não foi possível obter uma resposta da IA."
      });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "A IA não retornou uma resposta válida." });
    }

    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error("Chat API error:", error);
    return res.status(500).json({ error: "Ocorreu um erro ao conversar com a Sofia." });
  }
}
