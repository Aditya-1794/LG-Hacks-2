import React from 'react';
import { useNavigate } from 'react-router-dom';

function Group_Card({ title, volunteer_count, id }) {
    const navigate = useNavigate();
    return (
        <div className="group_card" onClick={() => navigate(`/chat?room=${id}`)} style={{borderRadius:"3", border: "1px solid red"}} >
            <h3>{title}</h3>
            <p>total volunteers: {volunteer_count}</p>
            <p>{id}</p>

        </div>
    );
}

export default Group_Card;