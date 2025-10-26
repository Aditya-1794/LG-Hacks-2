async function getSentiment(message) {
  const response = await fetch(
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        //API key removed for privacy
      },
      body: JSON.stringify({ inputs: message }),
    }
  );

  const result = await response.json();
  return result;
}

export default getSentiment;