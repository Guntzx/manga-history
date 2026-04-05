import type { APIRoute } from "astro";
import { extractMangas } from "../../lib/manga";

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const rawPatterns: string[] = Array.isArray(body?.patterns) ? body.patterns : [];

    if (rawPatterns.length === 0) {
      return new Response(JSON.stringify({ error: "No se enviaron patrones de búsqueda." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const patterns = rawPatterns.map(p => {
      try { return new RegExp(p, "i"); }
      catch { return new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); }
    });

    const result = await extractMangas(patterns);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? String(e) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
