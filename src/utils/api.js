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

// Keep false until the n8n Auto Mode branch stores the queue and a Schedule Trigger publishes one topic per day.
export const AUTO_MODE_WORKFLOW_READY = false;

// Sends the 30-topic queue to the n8n Auto Mode branch.
// n8n must route mode="auto_start" to persistent queue storage, not directly to LinkedIn.
export const sendAutoTopicsToN8n = async (topics) => {
  if (!AUTO_MODE_WORKFLOW_READY) {
    throw new Error(
      "Auto Mode is waiting for the n8n 30-day Schedule Trigger setup.",
    );
  }
  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "auto_start",
      totalDays: 30,
      timezone: "Asia/Kolkata",
      topics: topics.map((topic, index) => ({
        day: `Day ${index + 1}`,
        topic,
      })),
    }),
  });
  if (!response.ok) throw new Error("Could not send the 30-day queue to n8n");
  return await response.text();
};
