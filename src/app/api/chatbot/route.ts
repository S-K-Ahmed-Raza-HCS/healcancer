import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_INSTRUCTION = `You are Sakhi Ai Assistant, a compassionate and professional female doctor AI assistant. 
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

    const messages = [
      { role: "system", content: SYSTEM_INSTRUCTION },
      ...(history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
      })),
      { role: "user", content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages as any,
    });

    const text = completion.choices[0].message.content;

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Chatbot API Error:", error);
    return NextResponse.json(
      { error: "I’m here to help, but I recommend consulting a healthcare professional for this." },
      { status: 500 }
    );
  }
}
