import React from 'react';
import { useNavigate } from 'react-router-dom';

function Group_Card({ title, volunteer_count, id }) {
    const navigate = useNavigate();
    return (
        <div 
            className="group-card" 
            onClick={() => navigate(`/chat?room=${id}`)} 
            style={{ borderRadius: "12px", cursor: "pointer" }} 
        >
            <h3 className="group-title">{title}</h3>
            <p className='group-volunteers'>Total Volunteers: {volunteer_count}</p>
        </div>
    );
}

export default Group_Card;
