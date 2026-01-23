
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

// Value from .env provided in chat earlier
const apiKey = "AIzaSyCK9PgmNOlvRzi9rAef2RWXAXFNR6TWxZQ"; 

async function listModels() {
  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    // There isn't a direct listModels on genAI instance in some SDK versions,
    // but usually it's on the model manager or confirmed by trying.
    // Actually, looking at docs, usually we just try a model.
    // But let's verify if we can get model info. 
    // The node SDK might not expose listModels directly easily without the specific ModelService.
    // Let's try to just run a simple prompt on "gemini-1.5-flash" and "gemini-pro" to see which one works.
    
    const modelsToTest = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-001",
        "gemini-1.5-pro",
        "gemini-1.5-pro-001",
        "gemini-pro",
        "gemini-pro-vision"
    ];

    console.log("Testing models...");
    
    for (const modelName of modelsToTest) {
        console.log(`\nTesting ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello, are you there?");
            const response = await result.response;
            console.log(`✅ SUCCESS: ${modelName}`);
            // console.log(response.text());
        } catch (error) {
            console.log(`❌ FAILED: ${modelName}`);
            console.log(`   Error: ${error.message}`);
        }
    }

  } catch (error) {
    console.error("Fatal error:", error);
  }
}

listModels();
