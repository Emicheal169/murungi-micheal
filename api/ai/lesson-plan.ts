import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = req.body || {};
    const fallbackPlan = { topic: body.topic || "Introduction to Photosynthesis", duration: body.duration || "45 Minutes", gradeLevel: body.gradeLevel || "Grade 9", objectives: ["Understand light-dependent reactions", "Identify chloroplast structures", "Engage in group worksheet"], activities: [{ time: "0-10m", title: "Warm-up & Prior Knowledge", desc: "Interactive prompt on how plants absorb energy." }, { time: "10-25m", title: "Core Direct Instruction", desc: "Slide presentation with chlorophyll diagram." }, { time: "25-35m", title: "Guided Activity & Lab Sample", desc: "Students inspect leaf cross-sections in pairs." }, { time: "35-45m", title: "Exit Ticket & Formative Assessment", desc: "3-question quick check." }] };
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(200).json({ lessonPlan: fallbackPlan, fallback: true });
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert curriculum designer. Generate a structured lesson plan for a teacher.\nSubject: ${body.subject}\nGrade Level: ${body.gradeLevel}\nTopic: ${body.topic}\nDuration: ${body.duration || "45 minutes"}\nObjectives: ${body.learningObjectives || "Core understanding and practical application"}\n\nReturn only clean markdown with learning objectives, materials, timed lesson breakdown, formative assessment, and differentiation strategy.`;
    const response = await ai.models.generateContent({ model: "gemini-3.7-flash", contents: prompt });
    return res.status(200).json({ markdownPlan: response.text?.trim(), fallback: false });
  } catch (error: any) {
    console.error("Error generating lesson plan:", error);
    return res.status(500).json({ error: "Failed to generate lesson plan", details: error?.message });
  }
}
