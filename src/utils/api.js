const WEBHOOK_URL = "https://muskan2006.app.n8n.cloud/webhook/postflow";

export const sendTopicsToN8n = async (day, topics) => {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        day,
        topics,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to send topics to n8n");
    }

    return await response.text();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
