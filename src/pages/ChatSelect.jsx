import React, { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import './ChatSelect.css';
import Group_Card from "../components/Group_Card";

function ChatSelect() {
    const [groups, setGroups] = useState([]);

    const fetchVolunteerGroups = async () => {
        const { data: volunteerGroups, error } = await supabase
            .from('volunteer_group')
            .select('group_title, volunteer_count, id');

        if (error) {
            console.error(error);
            return;
        }

        setGroups(volunteerGroups || []);
        console.log("Volunteer groups fetched:", volunteerGroups);
    };

    useEffect(() => {
        fetchVolunteerGroups();
    }, []);

    // Inline Group_Card component
    // const GroupCard = ({ title, volunteer_count }) => (
    //     <div className="group-card">
    //         <h3 className="group-title">{title}</h3>
    //         <p className="group-volunteers">{volunteer_count} volunteers</p>
    //     </div>
    // );

    return (
        <div className="cards-grid">
            {groups.map((group, idx) => (
                <Group_Card 
                    key={idx} 
                    title={group.group_title} 
                    volunteer_count={group.volunteer_count} 
                    id={group.id}
                />
            ))}
        </div>
    );
}

export default ChatSelect;