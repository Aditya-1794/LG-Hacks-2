async function getSentiment(message) {
  const response = await fetch(
    "https://api-inference.huggingface.co/models/finiteautomata/bertweet-base-sentiment-analysis",
    {
      method: "POST",
      headers: {
        //Authorization: "Bearer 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",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: message }),
    }
  );

  const result = await response.json();
  return result;
}

export default getSentiment;