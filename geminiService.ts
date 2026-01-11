
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function parseAttendanceText(text: string, studentNames: string[]) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this attendance message from a teacher: "${text}". 
    The possible students in this batch are: ${studentNames.join(", ")}.
    Identify which students are marked "Present", "Absent", or "Excused". 
    If not explicitly mentioned, assume "Present".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          attendance: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                studentName: { type: Type.STRING },
                status: { type: Type.STRING, description: "present, absent, or excused" },
                confidence: { type: Type.NUMBER }
              },
              required: ["studentName", "status"]
            }
          }
        },
        required: ["attendance"]
      }
    }
  });

  return JSON.parse(response.text || '{"attendance": []}');
}
