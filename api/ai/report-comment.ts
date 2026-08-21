import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

function fallback(body: any) {
  const { studentName, subject, marks, attendance, strengths, weaknesses } = body;
  return `${studentName || "Student"} has demonstrated strong dedication in ${subject || "academics"} this term with a score of ${marks || "85"}% and ${attendance || "96"}% attendance. ${strengths ? `Key strengths in ${strengths} have been evident. ` : ""}${weaknesses ? `With focused practice on ${weaknesses}, further growth is expected.` : "Consistent effort is commended."} Excellent overall conduct.`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(200).json({ remark: fallback(req.body || {}), fallback: true });
    const body = req.body || {};
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a professional, thoughtful educator in a prestigious K-12 institution. Draft an authentic, encouraging, and constructive report card teacher remark for a student.\n\nStudent Details:\n- Name: ${body.studentName || "Student"}\n- Grade/Class: ${body.gradeLevel || "Grade 10"}\n- Subject / Overall Focus: ${body.subject || "General Academic Progress"}\n- Score/Performance: ${body.marks || "88"}%\n- Attendance Rate: ${body.attendance || "95"}%\n- Noted Strengths: ${body.strengths || "Active participation, problem solving"}\n- Areas for Improvement: ${body.weaknesses || "Time management during exam papers"}\n- Tone requested: ${body.tone || "Encouraging & Constructive"}\n\nWrite a 2-4 sentence cohesive narrative remark ready to be printed on the official report card.`;
    const response = await ai.models.generateContent({ model: "gemini-3.7-flash", contents: prompt });
    return res.status(200).json({ remark: response.text?.trim() || fallback(body), fallback: false });
  } catch (error: any) {
    console.error("Error generating report comment:", error);
    return res.status(500).json({ error: "Failed to generate report comment", details: error?.message });
  }
}
