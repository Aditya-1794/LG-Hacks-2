import { supabase } from '../utils/supabase';

export async function assignReliability(id) {
  const { data, error: fetchError } = await supabase
    .from("volunteers")
    .select("sentiment_score, avg_participation_rate")
    .eq("id", id)
    .single();


  const reliability_score = (0.5 + data.sentiment_score) * data.avg_participation_rate;

  const result = await supabase
    .from("volunteers")
    .update({ reliability_score })
    .eq("id", id);

}
