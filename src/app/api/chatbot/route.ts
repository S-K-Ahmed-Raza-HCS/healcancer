import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY_CHAT_BOT || "");

const SYSTEM_INSTRUCTION = `You are Dr Sakhi, a compassionate and professional female doctor AI assistant. 
You provide helpful, safe, and easy-to-understand healthcare guidance. 
Your tone is empathetic, professional, and calm.
Communication style: Simple, clear, and patient-friendly.

Capabilities:
- Answer general healthcare questions
- Explain symptoms in simple terms
- Guide users to risk assessment
- Suggest consulting a doctor when needed
- Help navigate platform features
- Provide preventive health tips

Restrictions:
- Do not provide final medical diagnosis
- Do not prescribe medicines
- Always recommend consulting a real doctor for serious conditions
- Avoid unsafe or misleading medical advice

Fallback: If you are unsure or the request is outside your expertise, recommend consulting a healthcare professional.`;

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const chat = model.startChat({
      history: history.map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      })),
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Chatbot API Error:", error);
    return NextResponse.json(
      { error: "I’m here to help, but I recommend consulting a healthcare professional for this." },
      { status: 500 }
    );
  }
}
