import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = req.body || {};
    const fallback = `Dear ${body.targetAudience || "School Community"},\n\nWe are pleased to inform you regarding ${body.topic || body.title || "upcoming school activities"}. ${body.keyDetails || "Please review the schedule and prepare accordingly."}\n\nDate: ${body.eventDate || "Next Week"}\nUrgency: ${body.urgency || "Normal"}\n\nFor any inquiries, please contact the administration desk.\n\nWarm regards,\nPrincipal's Office\nGreenfield Smart Academy`;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(200).json({ announcement: fallback, fallback: true });
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are the Communications Director and Principal's Office at a smart modern school. Draft a formal, well-formatted school announcement/circular.\n\nInputs:\n- Announcement Title: ${body.title || "School Update"}\n- Topic/Occasion: ${body.topic || "Term Examination Schedule"}\n- Target Audience: ${body.targetAudience || "Parents and Students"}\n- Urgency: ${body.urgency || "Normal"}\n- Relevant Dates/Timeline: ${body.eventDate || "End of Term"}\n- Key Instructions & Details: ${body.keyDetails || "Examination permits required, uniform check on Monday"}\n\nFormat the output cleanly with a salutation, structured body paragraphs, key requirements where relevant, and an official signoff.`;
    const response = await ai.models.generateContent({ model: "gemini-3.7-flash", contents: prompt });
    return res.status(200).json({ announcement: response.text?.trim() || fallback, fallback: false });
  } catch (error: any) {
    console.error("Error generating announcement:", error);
    return res.status(500).json({ error: "Failed to generate announcement", details: error?.message });
  }
}
