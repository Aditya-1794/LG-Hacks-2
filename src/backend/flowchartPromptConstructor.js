import { supabase } from "../utils/supabase";

// async function to fetch volunteers with selected fields
export async function getVolunteersFromDB() {
  const { data: volunteers, error } = await supabase
    .from('volunteers')
    .select('name, email, phone, skills, reliability_score, completed_tasks, location');

  if (error) {
    console.error('Error fetching volunteers:', error);
    return [];
  }

  return volunteers || [];
}

export default async function flowchartPromptConstructor(data) {
  const volunteers = await getVolunteersFromDB();  
  
  var input = {
        "project_title": data.project_title,
        "project_description": data.project_description,
        "location": data.location,
        "preferred_date_range": data.preferred_date_range,
        "expected_scale": data.expected_scale,
        "granularity": data.granularity,
        "constraints": data.constraints,
        "language": data.language,
        "timezone": data.timezone,
        "volunteers": volunteers
      }

    console.log(getVolunteersFromDB());

    const prompt = 
    `You are an AI logistics planner for community volunteer projects. 
    Input: a JSON object describing a volunteer project and optional volunteer pool and constraints.`

    +

    JSON.stringify(input) 

    +

    `
    Task: Produce a complete, actionable, machine-readable logistics plan for executing this project. 
OUTPUT MUST BE A SINGLE JSON OBJECT ONLY (no surrounding explanation or markdown). 
Validate that the JSON is syntactically correct. Do not output any other text.

Guidelines & behavior (apply ALL):
1. Read the input fields and use them to produce tasks that are practical for volunteers. If a volunteer list is provided, propose specific volunteer assignments (by id) for each task; otherwise propose role types and suggested volunteer counts.
2. Use "granularity" to control decomposition detail:
   - high = many small micro-tasks (5–25 min each)
   - medium = moderate tasks (30–90 min)
   - low = big tasks (2+ hours)
3. Respect constraints (budget, equipment, safety). If a required item is missing, mark the task requirement with status "needs_supply" and list alternatives/low-cost options.
4. For each task, output clear fields (see required output schema below). Each task must include an acceptance criterion and verification instruction (how to confirm completion).
5. For dependencies, ensure there are no cycles; return a DAG order (topologically consistent). Provide a suggested schedule (start/end times) within preferred_date_range when possible; otherwise leave schedule null.
6. Provide risk assessment per task (low/medium/high) and at least one mitigation action for non-low risks.
7. Produce a short contingency plan for the overall project (top 3 risks and fallback plans).
8. Generate short, ready-to-send communication templates (assignment message, reminder message, completion thank-you) for volunteers—personalized placeholders (e.g., {{volunteer_name}}, {{task_name}}, {{start_time}}).
9. Provide overall project-level summary: total_estimated_hours, total_volunteer_count (sum of suggested counts), total_estimated_cost_usd (sum of required materials), and a 2–3 sentence human friendly summary.
10. Provide an "explainability" array: for each major decision (why tasks were split this way, why someone assigned to a role), include one short justification sentence.
11. For each task, include a "confidence" float between 0.0 and 1.0 representing model confidence in estimate/assignment.
12. Output keys must follow the EXACT schema below. Use ISO 8601 date/time strings. Use minutes for duration where possible.

REQUIRED OUTPUT JSON SCHEMA (exact keys and types):

{
  "project_title": string,
  "project_id": string (short unique id),
  "summary": string (2-3 sentences human-friendly),
  "total_estimated_hours": number (decimal),
  "total_estimated_cost_usd": number (decimal),
  "total_volunteer_count": integer,
  "tasks": [
    {
      "task_id": string,
      "title": string,
      "description": string,
      "estimated_minutes": integer,
      "earliest_start": "YYYY-MM-DDTHH:MM:SS±HH:MM" or null,
      "latest_finish": "YYYY-MM-DDTHH:MM:SS±HH:MM" or null,
      "dependencies": ["task_id", ...],
      "required_skills": ["string", ...],
      "suggested_volunteer_count": integer,
      "assigned_volunteers": ["volunteer_id", ...] (empty array if none assigned),
      "materials": [
        {"item": "string", "quantity": number, "estimated_cost_usd": number, "optional": boolean}
      ],
      "location_notes": "string" or null,
      "acceptance_criteria": "string",
      "verification_instructions": "string",
      "risk_level": "low" | "medium" | "high",
      "risk_mitigation": "string",
      "tags": ["string", ...],
      "confidence": number (0.0-1.0)
    }
  ],
  "timeline": [
    {
      "task_id": string,
      "scheduled_start": "YYYY-MM-DDTHH:MM:SS±HH:MM" or null,
      "scheduled_end": "YYYY-MM-DDTHH:MM:SS±HH:MM" or null
    }
  ],
  "assignments": [
    {
      "task_id": string,
      "volunteer_ids": ["string", ...],
      "assignment_message": "string (use placeholders {{volunteer_name}}, {{task_name}}, {{start_time}})"
    }
  ],
  "contingency_plan": [
    {"risk": "string", "probability": "low|medium|high", "impact": "low|medium|high", "fallback": "string"}
  ],
  "communication_templates": {
    "assignment": "string (placeholders allowed)",
    "reminder": "string",
    "completion_thank_you": "string"
  },
  "impact_metrics": {
    "metrics": [
      {"name": "string", "unit": "string", "method_of_collection": "string"}
    ]
  },
  "explainability": [
    {"decision_point": "string", "justification": "string"}
  ],
  "confidence_overall": number (0.0-1.0)
}

Finally, assume the audience are community organizers with basic experience; keep language plain and actionable. Use the provided timezone and dates for scheduling. If required fields are missing in the input, make reasonable assumptions and annotate these assumptions in the "explainability" array.

END OF PROMPT.
    `


    return prompt;
}

