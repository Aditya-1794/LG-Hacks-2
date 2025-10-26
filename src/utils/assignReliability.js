import { supabase } from '../utils/supabase';

export async function assignReliability(id) {
  // Fetch messages, sentiment_score, and avg_participation_rate
  const { data, error: fetchError } = await supabase
    .from("volunteers")
    .select("messages, sentiment_score, avg_participation_rate")
    .eq("id", id)
    .single();

  if (fetchError) {
    console.error("Error fetching volunteer data:", fetchError);
    return;
  }

  let sentiment_score = data.sentiment_score;

  // If sentiment_score is null or undefined, compute it from messages
  if (sentiment_score == null && Array.isArray(data.messages) && data.messages.length > 0) {
    const sentiments = data.messages
      .filter(msg => msg?.sentiment !== undefined && msg?.sentiment !== null)
      .map(msg => Number(msg.sentiment));

    sentiment_score = sentiments.length > 0
      ? sentiments.reduce((a, b) => a + b, 0) / sentiments.length
      : 0;

    // Update the sentiment_score column in the database
    await supabase
      .from("volunteers")
      .update({ sentiment_score })
      .eq("id", id);
  }

  // Now calculate reliability_score
  const reliability_score = (0.5 + sentiment_score) * data.avg_participation_rate;

  // Update reliability_score in the database
  const { error: updateError } = await supabase
    .from("volunteers")
    .update({ reliability_score })
    .eq("id", id);

  if (updateError) console.error("Error updating reliability_score:", updateError);
}