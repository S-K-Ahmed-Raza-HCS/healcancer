const testChatbot = async () => {
  const url = "http://localhost:3000/api/chatbot";
  const payload = {
    message: "Hi Dr Sakhi, I have a headache. What should I do?",
    history: []
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    console.log("Response Status:", response.status);
    console.log("Response Data:", JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Test failed:", error);
  }
};

testChatbot();
