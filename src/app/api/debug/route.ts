export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const baseURL = process.env.OPENAI_BASE_URL || '';

  try {
    const res = await fetch(`${baseURL}chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: [{ role: 'user', content: '你好' }],
        max_tokens: 20,
        stream: false,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const text = await res.text();
    return Response.json({ 
      status: res.status, 
      ok: res.ok,
      body: text.slice(0, 500),
      url: `${baseURL}chat/completions`,
    });
  } catch (error: any) {
    return Response.json({ 
      error: error.message,
      url: `${baseURL}chat/completions`,
      cause: error.cause?.message || null,
    }, { status: 500 });
  }
}
