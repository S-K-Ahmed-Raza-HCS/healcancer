import { GoogleGenerativeAI } from "@google/generative-ai";

const listModels = async () => {
  const API_KEY = "AIzaSyADPw04RacigYguqT7TcCwdHyzSJL4Giv4";
  try {
    const models = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
    const data = await models.json();
    const proModels = data.models.filter((m: any) => m.name.toLowerCase().includes("pro"));
    console.log(JSON.stringify(proModels, null, 2));
  } catch (error) {
    console.error("Error listing models:", error);
  }
};

listModels();
