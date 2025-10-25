import React, { useState } from 'react';
import promptLLM from '../backend/llm';
import getSentiment from '../backend/sentiment';
import { supabase } from '../utils/supabase';

import './Home.css';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import logo from '../assets/images/fun_logo.png'

import flowchartPromptConstructor from '../backend/flowchartPromptConstructor'
import {assignReliability} from "../utils/assignReliability"

import ReactFlow from 'reactflow';
import 'reactflow/dist/style.css';


function Home() {
  const [message, setMessage] = useState('I love volunteering');
  const [LLMPrompt, setLLMPrompt] = useState('');
  const [sentiment, setSentiment] = useState(null);

  const [popupOpen, setPopupOpen] = useState(false);
  const navigate = useNavigate();
  //parameters for LLM input
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [preferred_date_range, setPreferred_date_range] = useState('');
  const [expected_scale, setExpected_scale] = useState('');
  const [granularity, setGranularity] = useState('');
  const [constraints, setConstraints] = useState('');
  const [language, setLanguage] = useState('');
  const [timezone, setTimezone] = useState('');

  //edges and nodes for react flow chart
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  //loading state for skeleton loading thing
  const [loading, setLoading] = useState(false);

  // Skeleton Node Component
const SkeletonNode = ({ delay = 0 }) => (
  <div
    style={{
      width: 120,
      height: 50,
      background: '#e0e0e0',
      borderRadius: 8,
      marginBottom: 20,
      animation: 'pulse 1.5s ease-in-out infinite',
      animationDelay: `${delay}s`,
    }}
  />
);

// Keyframes (make sure to include in your CSS or style tag)
/*
@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.4; }
  100% { opacity: 1; }
}
*/

const SkeletonFlowchart = () => {
  const yOffsets = [0, 1, 2]; // number of nodes in middle columns

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 100, position: "relative", top: 100 }}>
      
      {/* Overview Column */}
      <div>
        <SkeletonNode delay={0} /> {/* Overview */}
      </div>

      {/* Tasks Column */}
      <div>
        {yOffsets.map((i) => (
          <SkeletonNode key={i} delay={0.3} /> // staggered after overview
        ))}
      </div>

      {/* Volunteers Column */}
      <div>
        {yOffsets.map((i) => (
          <SkeletonNode key={i} delay={0.6} /> // staggered after tasks
        ))}
      </div>

      {/* Assignment Column */}
      <div>
        <SkeletonNode delay={0.9} />
      </div>

      {/* Final Column */}
      <div>
        <SkeletonNode delay={1.2} />
      </div>
    </div>
  );
};



  const analyzeSentiment = async () => {
    const result = await getSentiment(message);
    const pos_score = result[0].find(item => item.label === 'POS')?.score || 0;
    const neg_score = result[0].find(item => item.label === 'NEG')?.score || 0;
    const sentimentValue = 0.5 * (pos_score - neg_score);
    setSentiment(sentimentValue);
    console.log('Sentiment Value:', sentimentValue);
  };

  const assignVolunteers = async() => {
    
  }
  const fetchLLMResponse = async (prompt) => { 
    try {
      const response = await promptLLM(prompt);
      const text = response?.message?.content?.[0]?.text || 'No response';
      
      return text;
    } catch (err) {
      console.error(err);
    }
  };

  //MAIN FUNCTION TO GENERATE FLOWCHART FROM USER INPUT
  //INPUTS --> prompt --> data pulled from database
  //OUTPUT --> setAssistantResponse --> display flowchart
  const generateFlowChart = async (prompt) => {
    setLoading(true);
    try {
      var data = {
        "project_title": prompt,
        "project_description": description,
        "location": location,
        "preferred_date_range": preferred_date_range,
        "expected_scale": expected_scale,
        "granularity": granularity,
        "constraints": constraints,
        "language": language,
        "timezone": timezone
      }
      
      const FinalPrompt = flowchartPromptConstructor(data);
      // console.log("FINAL PROMPT: " + FinalPrompt);
      
      //THIS IS THE MAIN RESPONSE THAT THE LLM OUTPUTS WHICH WE NEED TO STORE IN THE DB AND MAKE A FLOWCHART OUT OF
      var response = await fetchLLMResponse(FinalPrompt);
//       var response = `{
//   "project_title": "Community Garden Cleanup",
//   "project_id": "CGC-2023-01",
//   "summary": "A community garden cleanup project to prepare the space for the upcoming planting season. Tasks include removing debris, pruning plants, and organizing tools. The project aims to create a safe and welcoming environment for gardeners and visitors.",
//   "total_estimated_hours": 12.5,
//   "total_estimated_cost_usd": 150.0,
//   "total_volunteer_count": 15,
//   "tasks": [
//     {
//       "task_id": "T1",
//       "title": "Remove Debris",
//       "description": "Clear the garden of leaves, branches, and other debris.",
//       "estimated_minutes": 120,
//       "earliest_start": "2023-10-15T09:00:00-05:00",
//       "latest_finish": "2023-10-15T12:00:00-05:00",
//       "dependencies": [],
//       "required_skills": [],
//       "suggested_volunteer_count": 5,
//       "assigned_volunteers": ["V1", "V2", "V3", "V4", "V5"],
//       "materials": [
//         {"item": "Gloves", "quantity": 5, "estimated_cost_usd": 25.0, "optional": false},
//         {"item": "Rake", "quantity": 3, "estimated_cost_usd": 30.0, "optional": false},
//         {"item": "Trash Bags", "quantity": 10, "estimated_cost_usd": 15.0, "optional": false}
//       ],
//       "location_notes": "Community Garden, Section A",
//       "acceptance_criteria": "All debris removed and disposed of properly.",
//       "verification_instructions": "Inspect the garden for any remaining debris.",
//       "risk_level": "low",
//       "risk_mitigation": "N/A",
//       "tags": ["cleanup"],
//       "confidence": 0.9
//     },
//     {
//       "task_id": "T2",
//       "title": "Prune Plants",
//       "description": "Trim overgrown plants and remove dead branches.",
//       "estimated_minutes": 90,
//       "earliest_start": "2023-10-15T12:30:00-05:00",
//       "latest_finish": "2023-10-15T14:00:00-05:00",
//       "dependencies": ["T1"],
//       "required_skills": ["Pruning"],
//       "suggested_volunteer_count": 4,
//       "assigned_volunteers": ["V6", "V7", "V8", "V9"],
//       "materials": [
//         {"item": "Pruning Shears", "quantity": 4, "estimated_cost_usd": 40.0, "optional": false},
//         {"item": "Gloves", "quantity": 4, "estimated_cost_usd": 20.0, "optional": false}
//       ],
//       "location_notes": "Community Garden, Section B",
//       "acceptance_criteria": "All plants pruned and shaped.",
//       "verification_instructions": "Inspect the plants for proper pruning.",
//       "risk_level": "medium",
//       "risk_mitigation": "Provide safety training and ensure volunteers wear gloves.",
//       "tags": ["gardening"],
//       "confidence": 0.85
//     },
//     {
//       "task_id": "T3",
//       "title": "Organize Tools",
//       "description": "Sort and arrange gardening tools in the shed.",
//       "estimated_minutes": 60,
//       "earliest_start": "2023-10-15T14:30:00-05:00",
//       "latest_finish": "2023-10-15T15:30:00-05:00",
//       "dependencies": ["T1"],
//       "required_skills": [],
//       "suggested_volunteer_count": 3,
//       "assigned_volunteers": ["V10", "V11", "V12"],
//       "materials": [
//         {"item": "Storage Bins", "quantity": 5, "estimated_cost_usd": 30.0, "optional": false},
//         {"item": "Labels", "quantity": 1, "estimated_cost_usd": 5.0, "optional": false}
//       ],
//       "location_notes": "Garden Shed",
//       "acceptance_criteria": "All tools sorted and labeled.",
//       "verification_instructions": "Check the shed for organized tools.",
//       "risk_level": "low",
//       "risk_mitigation": "N/A",
//       "tags": ["organization"],
//       "confidence": 0.95
//     }
//   ],
//   "timeline": [
//     {"task_id": "T1", "scheduled_start": "2023-10-15T09:00:00-05:00", "scheduled_end": "2023-10-15T12:00:00-05:00"},
//     {"task_id": "T2", "scheduled_start": "2023-10-15T12:30:00-05:00", "scheduled_end": "2023-10-15T14:00:00-05:00"},
//     {"task_id": "T3", "scheduled_start": "2023-10-15T14:30:00-05:00", "scheduled_end": "2023-10-15T15:30:00-05:00"}
//   ],
//   "assignments": [
//     {
//       "task_id": "T1",
//       "volunteer_ids": ["V1", "V2", "V3", "V4", "V5"],
//       "assignment_message": "Hi {{volunteer_name}}, you're assigned to the Remove Debris task on {{start_time}}. Please meet at the Community Garden, Section A. Looking forward to your help!"
//     },
//     {
//       "task_id": "T2",
//       "volunteer_ids": ["V6", "V7", "V8", "V9"],
//       "assignment_message": "Hello {{volunteer_name}}, you'll be pruning plants on {{start_time}}. Meet at the Community Garden, Section B. Don't forget to wear gloves!"
//     }
//   ],
//   "contingency_plan": [
//     {"risk": "Inclement Weather", "probability": "medium", "impact": "high", "fallback": "Reschedule the project to the following weekend."},
//     {"risk": "Shortage of Tools", "probability": "low", "impact": "medium", "fallback": "Purchase additional tools or borrow from neighboring communities."},
//     {"risk": "Low Volunteer Turnout", "probability": "medium", "impact": "high", "fallback": "Reassign tasks to reduce workload and extend project timeline if necessary."}
//   ],
//   "communication_templates": {
//     "assignment": "Hi {{volunteer_name}}, you're assigned to {{task_name}} on {{start_time}}. Please meet at {{location}}. Looking forward to your help!",
//     "reminder": "Reminder: Your task {{task_name}} starts at {{start_time}}. Don't forget to bring any required items!",
//     "completion_thank_you": "Thank you, {{volunteer_name}}, for completing {{task_name}}! Your contribution is greatly appreciated."
//   },
//   "impact_metrics": {
//     "metrics": [
//       {"name": "Debris Removed", "unit": "cubic yards", "method_of_collection": "Estimate based on trash bags filled"},
//       {"name": "Plants Pruned", "unit": "number", "method_of_collection": "Count of pruned plants"},
//       {"name": "Tools Organized", "unit": "number", "method_of_collection": "Count of sorted and labeled tools"}
//     ]
//   },
//   "explainability": [
//     {"decision_point": "Task Decomposition", "justification": "Tasks were split based on granularity level 'medium', ensuring manageable workload for volunteers."},
//     {"decision_point": "Volunteer Assignments", "justification": "Volunteers were assigned based on availability and skill set, ensuring efficient task completion."},
//     {"decision_point": "Material Estimates", "justification": "Material quantities and costs were estimated based on similar past projects and current market prices."}
//   ],
//   "confidence_overall": 0.88
// }`
      response = JSON.parse(response);

      createFlowchartData(response);
      
      setLoading(false);
      //console.log(response);

      const group_title = response.project_title;
      const volunteer_count = response.total_volunteer_count;
      const expected_hours = response.total_estimated_hours;  
      console.log(group_title);
      const res = await supabase
        .from("volunteer_group")
        .insert([{ group_title, volunteer_count, expected_hours }]); //add more things to add to volunteer_group from LLM response
      


      if (res.error) {
        console.error("Insert failed:", res.error.message);
      } else {
        console.log("Insert successful:", res.data);
      }
      
      // return(
      //   <div className="completeFlowChart">
      //     <ReactFlow
      //       nodes={nodes}
      //       edges={edges}
      //       fitView
      //       style={{ width: '100%', height: '80vh', background: '#f9fafb' }}
      //     />
      //   </div>
      // )
      
    } catch (err) {
      alert(err);
    }
  }


  //THIS FUNCTION TAKES LLM JSON RESPONSE AND CREATES THE NODES AND EDGES FOR THE REACT FLOW CHART
  // REPLACE your existing createFlowchartData with this function
const createFlowchartData = (data) => {
  const tasks = data.tasks || [];
  const nodes = [];
  const edges = [];

  // --- COLUMN X POSITIONS ---
  const X_OVERVIEW = 0;
  const X_SUBTASKS = 350;
  const X_VOLUNTEERS = 650;
  const X_RESULT = 900;   // result node column
  const X_FINAL = 1250;

  // --- OVERVIEW NODE ---
  const overviewNode = {
    id: 'overview',
    position: { x: X_OVERVIEW, y: 200 },
    data: { label: 'Overview' },
    type: 'input',
    style: { background: '#8dd3c7', padding: 10, borderRadius: 8 },
  };
  nodes.push(overviewNode);

  // --- FINAL RESULT NODE ---
  const finalNode = {
    id: 'final',
    position: { x: X_FINAL, y: 200 },
    data: { label: 'Final Result' },
    type: 'output',
    style: { background: '#8dd3c7', padding: 10, borderRadius: 8 },
    // add handles:
    sourcePosition: 'right', // where edges start
    targetPosition: 'left',  // where edges end
  };
  nodes.push(finalNode);

  // --- TASKS + VOLUNTEERS + RESULTS ---
  let yOffset = 50;
  tasks.forEach((task, i) => {
    const taskId = `task-${i}`;
    // use assigned_volunteers array if present; otherwise create a placeholder
    const volunteers = (task.assigned_volunteers && task.assigned_volunteers.length > 0)
      ? task.assigned_volunteers
      : ['Unassigned'];

    // build materials label string for the overview -> task edge
    let materialsLabel = '';
    if (Array.isArray(task.materials) && task.materials.length > 0) {
      materialsLabel = task.materials
        .map(m => {
          // support object format {item, quantity} or simple strings
          if (typeof m === 'string') return m;
          const qty = m.quantity !== undefined ? ` x${m.quantity}` : '';
          return `${m.item || m.name || ''}${qty}`.trim();
        })
        .join('\n');
    }

    // --- Subtask node: show title + description (JSX label)
    const subtaskNode = {
      id: taskId,
      position: { x: X_SUBTASKS, y: yOffset + i * 220 },
      data: {
        label: (
          <div style={{ maxWidth: 220 }}>
            <div style={{ fontWeight: '700', marginBottom: 6 }}>{task.title}</div>
            {task.description ? (
              <div style={{ fontSize: 12, color: '#333' }}>{task.description}</div>
            ) : null}
          </div>
        )
      },
      style: { background: '#b3de69', padding: 10, borderRadius: 8, minWidth: 220 },
      // add handles:
      sourcePosition: 'right', // where edges start
      targetPosition: 'left',  // where edges end
    };
    nodes.push(subtaskNode);

    // --- Edge overview -> subtask (with materials label if present) ---
    const overviewEdge = {
      id: `e-overview-${taskId}`,
      source: 'overview',
      target: taskId,
      animated: true,
    };
    if (materialsLabel) {
      overviewEdge.label = `Materials: ${materialsLabel}`;
      overviewEdge.labelBgPadding = [6, 4];
      overviewEdge.labelBgBorderRadius = 4;
      overviewEdge.labelBgStyle = { fill: '#fff', color: '#000', fillOpacity: 0.9 };
    }
    edges.push(overviewEdge);

    // --- Volunteer nodes ---
    const volunteerNodes = [];
    volunteers.forEach((volunteerId, j) => {
      const vId = `${taskId}-vol-${j}`;
      const volunteerNode = {
        id: vId,
        position: { x: X_VOLUNTEERS, y: yOffset + i * 220 + j * 60 },
        data: { label: volunteerId },
        style: { background: '#80b1d3', padding: 8, borderRadius: 8, minWidth: 140 },
        // add handles:
        sourcePosition: 'right', // where edges start
        targetPosition: 'left',  // where edges end
      };
      nodes.push(volunteerNode);
      volunteerNodes.push(volunteerNode);

      // connect subtask → volunteer
      edges.push({
        id: `e-${taskId}-${vId}`,
        source: taskId,
        target: vId,
        animated: true,
      });
    });

    // --- Result node for the task (acceptance criteria + verification instructions) ---
    const resultNodeId = `${taskId}-result`;
    const acceptance = task.acceptance_criteria || 'No acceptance criteria provided';
    const verification = task.verification_instructions || 'No verification instructions provided';
    const resultNode = {
      id: resultNodeId,
      position: { x: X_RESULT, y: yOffset + i * 220 },
      data: {
        label: (
          <div style={{ maxWidth: 260 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Task Result</div>
            <div style={{ fontSize: 12, marginBottom: 6 }}>
              <strong>Acceptance:</strong> {acceptance}
            </div>
            <div style={{ fontSize: 12 }}>
              <strong>Verify:</strong> {verification}
            </div>
          </div>
        )
      },
      style: { background: '#fccde5', padding: 10, borderRadius: 8, minWidth: 260 },
      // add handles:
      sourcePosition: 'right', // where edges start
      targetPosition: 'left',  // where edges end
    };
    nodes.push(resultNode);

    // connect volunteers -> result
    volunteerNodes.forEach(vNode => {
      edges.push({
        id: `e-${vNode.id}-${resultNodeId}`,
        source: vNode.id,
        target: resultNodeId,
        animated: true,
      });
    });

    // connect result -> final
    edges.push({
      id: `e-${resultNodeId}-final`,
      source: resultNodeId,
      target: 'final',
      animated: true,
    });
  });

  setNodes(nodes);
  setEdges(edges);
};

  

  return (
    <div className='homepageBody'>
      {/* <div>
        <button onClick={() => assignVolunteers()}>Click to auto-assign volunteers</button> 
        <button onClick={() => assignReliability(1)}>test button</button>
        <button onClick={() => navigate('/chat')}>press here</button>
      </div> */}
       <div className="flowchartBox">
          {loading ? <SkeletonFlowchart /> : (
            <ReactFlow nodes={nodes} edges={edges} style={{ width: '100%', height: '1200px' }} />
          )}
        </div>
      <div className="inputBox">
        <input className="inputBoxText" type="text" placeholder='Enter task to decompose' onChange={(e) => setLLMPrompt(e.target.value)} />
        <buttom className="inputBoxButton" onClick={() => generateFlowChart(LLMPrompt)}>❃</buttom>
      </div>
      <div className="additionalInfo1">
        <input className="additionalInfoInput" type="text" placeholder="project description" onChange={(e) => setDescription(e.target.value)} />
        <input className="additionalInfoInput" type="text" placeholder="location" onChange={(e) => setLocation(e.target.value)} />
      </div>
      <h2 className="smallHeader" onClick={() => setPopupOpen(!popupOpen)}>
        Additional Details ↓
      </h2>
      <div className={`additionalInfo2-wrapper ${popupOpen ? "open" : ""}`}>
        <div className="additionalInfo2">
          <input className="additionalInfoInput" type="text" placeholder="preferred date range" onChange={(e) => setPreferred_date_range(e.target.value)} />
          <input className="additionalInfoInput" type="text" placeholder="expected scale" onChange={(e) => setExpected_scale(e.target.value)} />
          <input className="additionalInfoInput" type="text" placeholder="granularity" onChange={(e) => setGranularity(e.target.value)} />
          <input className="additionalInfoInput" type="text" placeholder="constraints" onChange={(e) => setConstraints(e.target.value)} />
          <input className="additionalInfoInput" type="text" placeholder="language" onChange={(e) => setLanguage(e.target.value)} />
          <input className="additionalInfoInput" type="text" placeholder="timezone" onChange={(e) => setTimezone(e.target.value)} />
        </div>
      </div>

    </div>
  );
}

export default Home;