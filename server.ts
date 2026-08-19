import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", name: "SmartSchoolsHub API", timestamp: new Date().toISOString() });
  });

  // Helper for lazy Gemini Client initialization
  function getGeminiClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // AI Route: Generate Personalized Student Report Card Comment
  app.post("/api/ai/report-comment", async (req: Request, res: Response) => {
    try {
      const { studentName, gradeLevel, subject, marks, attendance, strengths, weaknesses, tone } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        // Fallback intelligent generator if GEMINI_API_KEY is not configured
        const remark = `${studentName} has demonstrated strong dedication in ${subject || 'academics'} this term with a score of ${marks || '85'}% and ${attendance || '96'}% attendance. ${
          strengths ? `Key strengths in ${strengths} have been evident. ` : ''
        }${weaknesses ? `With focused practice on ${weaknesses}, further growth is expected.` : 'Consistent effort is commended.'} Excellent overall conduct.`;
        return res.json({ remark, fallback: true });
      }

      const prompt = `You are a professional, thoughtful educator in a prestigious K-12 institution.
Draft an authentic, encouraging, and constructive report card teacher remark for a student.

Student Details:
- Name: ${studentName || 'Student'}
- Grade/Class: ${gradeLevel || 'Grade 10'}
- Subject / Overall Focus: ${subject || 'General Academic Progress'}
- Score/Performance: ${marks || '88'}%
- Attendance Rate: ${attendance || '95'}%
- Noted Strengths: ${strengths || 'Active participation, problem solving'}
- Areas for Improvement: ${weaknesses || 'Time management during exam papers'}
- Tone requested: ${tone || 'Encouraging & Constructive'} (e.g. Formal, Enthusiastic, Mentoring, CBC Competency-focused)

Write a 2-4 sentence cohesive narrative remark ready to be printed on the official report card. Avoid generic buzzwords; speak directly to the student's learning trajectory.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      const remark = response.text?.trim() || `${studentName} has performed consistently well this term. Keep up the high standard!`;
      return res.json({ remark, fallback: false });
    } catch (error: any) {
      console.error("Error generating report comment:", error);
      res.status(500).json({ error: "Failed to generate report comment", details: error.message });
    }
  });

  // AI Route: Generate Official School Circular / Notice / Newsletter Announcement
  app.post("/api/ai/announcement", async (req: Request, res: Response) => {
    try {
      const { title, topic, targetAudience, urgency, eventDate, keyDetails } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        const announcement = `Dear ${targetAudience || 'School Community'},\n\nWe are pleased to inform you regarding ${topic || title || 'upcoming school activities'}. ${
          keyDetails || 'Please review the schedule and prepare accordingly.'
        }\n\nDate: ${eventDate || 'Next Week'}\nUrgency: ${urgency || 'Normal'}\n\nFor any inquiries, please contact the administration desk.\n\nWarm regards,\nPrincipal's Office\nGreenfield Smart Academy`;
        return res.json({ announcement, fallback: true });
      }

      const prompt = `You are the Communications Director and Principal's Office at a smart modern school.
Draft a formal, well-formatted school announcement/circular.

Inputs:
- Announcement Title: ${title || 'School Update'}
- Topic/Occasion: ${topic || 'Term Examination Schedule'}
- Target Audience: ${targetAudience || 'Parents and Students'} (e.g. All, Teachers, Parents, High School Students)
- Urgency: ${urgency || 'Normal'} (e.g. High/Urgent, Normal, Informational)
- Relevant Dates/Timeline: ${eventDate || 'End of Term'}
- Key Instructions & Details: ${keyDetails || 'Examination permits required, uniform check on Monday'}

Format the output cleanly with a salutation, structured body paragraphs with bullet points for key requirements if relevant, and official signoff.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      const announcement = response.text?.trim() || "";
      return res.json({ announcement, fallback: false });
    } catch (error: any) {
      console.error("Error generating announcement:", error);
      res.status(500).json({ error: "Failed to generate announcement", details: error.message });
    }
  });

  // AI Route: Generate Lesson Plan / Curriculum Outline
  app.post("/api/ai/lesson-plan", async (req: Request, res: Response) => {
    try {
      const { subject, gradeLevel, topic, duration, learningObjectives } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          lessonPlan: {
            topic: topic || "Introduction to Photosynthesis",
            duration: duration || "45 Minutes",
            gradeLevel: gradeLevel || "Grade 9",
            objectives: ["Understand light-dependent reactions", "Identify chloroplast structures", "Engage in group worksheet"],
            activities: [
              { time: "0-10m", title: "Warm-up & Prior Knowledge", desc: "Interactive prompt on how plants absorb energy." },
              { time: "10-25m", title: "Core Direct Instruction", desc: "Slide presentation with chlorophyll diagram." },
              { time: "25-35m", title: "Guided Activity & Lab Sample", desc: "Students inspect leaf cross-sections in pairs." },
              { time: "35-45m", title: "Exit Ticket & Formative Assessment", desc: "3-question quick check on Google Classroom." }
            ]
          },
          fallback: true
        });
      }

      const prompt = `You are an expert curriculum designer. Generate a structured lesson plan for a teacher.
Subject: ${subject}
Grade Level: ${gradeLevel}
Topic: ${topic}
Duration: ${duration || '45 minutes'}
Objectives: ${learningObjectives || 'Core understanding and practical application'}

Return only a clean markdown response with:
1. Learning Objectives (3 bullet points)
2. Materials & Prerequisites
3. Step-by-step Timed Lesson Breakdown
4. Formative Assessment / Exit Ticket Questions
5. Differentiation Strategy (for advanced & struggling learners)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      return res.json({ markdownPlan: response.text?.trim(), fallback: false });
    } catch (error: any) {
      console.error("Error generating lesson plan:", error);
      res.status(500).json({ error: "Failed to generate lesson plan", details: error.message });
    }
  });

  // Vite middleware for development vs Static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SmartSchoolsHub server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
