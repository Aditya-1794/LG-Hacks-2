import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { supabase } from "../utils/supabase";
import "./Dashboard.css";

function Dashboard() {
  const [volunteers, setVolunteers] = useState([]);
  const [chartData, setChartData] = useState({
    options: {
      chart: { id: "reliability-chart" },
      xaxis: { categories: [] },
      title: { text: "Volunteer Reliability Scores", align: "center" },
      colors: ["#2E93fA"],
    },
    series: [
      {
        name: "Reliability",
        data: [],
      },
    ],
  });

  useEffect(() => {
    const fetchVolunteers = async () => {
      const { data, error } = await supabase
        .from("volunteers")
        .select("id, name, skills, reliability_score")
        .order("id", { ascending: true });

      if (error) {
        console.error("Error fetching volunteers:", error);
      } else if (data) {
        setVolunteers(data);

        // Prepare chart data
        const names = data.map((v) => v.name);
        const scores = data.map((v) => Math.round(v.reliability_score * 100) / 10 || 0);

      }
    };

    fetchVolunteers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dashboard-container">

      {/* Volunteer Table */}
      <table className="volunteer-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Skills</th>
            <th>Reliability Score</th>
          </tr>
        </thead>
        <tbody>
          {volunteers.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center", padding: "10px" }}>
                No volunteers found.
              </td>
            </tr>
          ) : (
            volunteers.sort((a, b) => a.id - b.id).map((volunteer) => (
              <tr key={volunteer.id}>
                <td>{volunteer.id}</td>
                <td>{volunteer.name}</td>
                <td>
                  {Array.isArray(volunteer.skills)
                    ? volunteer.skills.join(", ")
                    : volunteer.skills}
                </td>
                <td>{volunteer.reliability_score ?? "N/A"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;

