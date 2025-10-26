import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import getSentiment from '../backend/sentiment';
import { useLocation } from 'react-router-dom';

import "./chat.css"

function Chat() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const roomId = queryParams.get('room');
  const roomIdStr = roomId != null ? String(roomId) : null;

  // State for the input box
  const [messageInput, setMessageInput] = useState('');
  
  // State for all messages for this room (merged from group members)
  const [messages, setMessages] = useState([]);
  // const [sentiment, setSentiment] = useState(null);

  // State for current user (auth)
  const [currentUser, setCurrentUser] = useState(null);
  const analyzeSentiment = async (msg) => {
    const result = await getSentiment(msg);
    const pos_score = result[0].find(item => item.label === 'POS')?.score || 0;
    const neg_score = result[0].find(item => item.label === 'NEG')?.score || 0;
    const sentimentValue = 0.5 * (pos_score - neg_score);
    console.log('Sentiment Value:', sentimentValue);
    return sentimentValue;  
  };

  useEffect(() => {
    if (!roomIdStr) return;
    fetchMessagesForRoom();
  }, [roomIdStr, currentUser]);


  // On mount, fetch the current auth user
  useEffect(() => {
    supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        console.error("Error fetching current user:", error);
      } else {
        console.log("Current logged in user:", data?.user);
        setCurrentUser(data?.user);
        // instead of fetching only this user's messages, fetch room messages
        fetchMessagesForRoom();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- REPLACED FETCH: fetch messages for the room from all group members ----------
  const fetchMessagesForRoom = async () => {
    if (!roomIdStr) {
      console.warn('No room id provided in query string');
      setMessages([]);
      return;
    }

    try {
      console.log('Fetching volunteer_ids for room:', roomIdStr);

      const { data: groupData, error: groupErr } = await supabase
        .from('volunteer_group')
        .select('volunteer_ids')
        .eq('id', isNaN(Number(roomIdStr)) ? roomIdStr : Number(roomIdStr))
        .maybeSingle();

      if (groupErr) {
        console.error('Error fetching volunteer_group row:', groupErr);
        setMessages([]);
        return;
      }
      if (!groupData || !Array.isArray(groupData.volunteer_ids)) {
        console.warn('No group or no volunteer_ids found for room:', roomIdStr);
        setMessages([]);
        return;
      }

      const memberIds = groupData.volunteer_ids;
      console.log('memberIds for room:', memberIds);
      if (memberIds.length === 0) {
        setMessages([]);
        return;
      }

      // Fetch volunteers for those IDs — **include email** so we can display it
      const { data: volunteersData, error: volErr } = await supabase
        .from('volunteers')
        .select('id, email, messages, name')          // <-- added email here
        .in('id', memberIds);

      if (volErr) {
        console.error('Error fetching volunteers by ids:', volErr);
        setMessages([]);
        return;
      }

      // DEBUG: log volunteersData (first few)
      console.log('volunteersData sample:', volunteersData && volunteersData.slice(0, 5));

      // Merge & filter messages, using robust roomId matching:
      let merged = [];
      for (const vol of volunteersData || []) {
        const userMessages = Array.isArray(vol.messages) ? vol.messages : [];
        // DEBUG: log the first message for this volunteer to inspect shape
        if (userMessages.length > 0) {
          console.log(`Volunteer ${vol.id} first message sample:`, userMessages[0]);
        } else {
          console.log(`Volunteer ${vol.id} has no messages or messages=null`);
        }

        const roomMessages = userMessages.filter(m => {
          if (!m) return false;
          // normalize both sides
          const mRoomRaw = m.roomId;
          const mRoomStr = (mRoomRaw === undefined || mRoomRaw === null) ? '' : String(mRoomRaw).trim();
          const targetStr = String(roomIdStr).trim();

          // match if strings equal OR numeric equal
          return mRoomStr === targetStr || (mRoomStr !== '' && !isNaN(Number(mRoomStr)) && Number(mRoomStr) === Number(targetStr));
        }).map(m => ({ ...m, userId: vol.id, userEmail: vol.email })); // <-- attach userEmail

        merged = merged.concat(roomMessages);
      }

      // Sort by timestamp ascending
      merged.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

      console.log('Fetched and merged messages for room', roomIdStr, merged.length);
      if (merged.length === 0) {
        console.warn('No messages matched the roomId. Check the console logs above to inspect volunteers/messages.');
      }
      setMessages(merged);
    } catch (err) {
      console.error('Unexpected error fetching room messages:', err);
      setMessages([]);
    }
  };


  // If room changes or after login/currentUser changes, re-fetch room messages
  useEffect(() => {
    fetchMessagesForRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomIdStr, currentUser]);


  // Function to handle sending a new message (kept mostly as you had it)
  const handleSendMessage = async () => {
    if (!messageInput) return;
    if (!currentUser?.email) return;

    // Create a new message object with temporary sentiment (e.g., null)
    const tempMessage = {
      text: messageInput,
      timestamp: new Date().toISOString(),
      sentiment: null, // will be updated later
      roomId: roomIdStr
    };

    // Append immediately to local state so chat updates instantly
    // show it as sent by current user (now include userEmail)
    setMessages(prev => [...prev, { ...tempMessage, userId: currentUser.id ?? currentUser.email, userEmail: currentUser.email }]);
    setMessageInput(""); // clear input instantly

    // Now calculate sentiment in background
    const sentimentValue = await analyzeSentiment(messageInput);
    const newMessageWithSentiment = { ...tempMessage, sentiment: sentimentValue };

    // Update the message in local state to include sentiment (preserve userEmail)
    setMessages(prev => prev.map(msg =>
      msg.timestamp === tempMessage.timestamp ? { ...newMessageWithSentiment, userId: currentUser.id ?? currentUser.email, userEmail: currentUser.email } : msg
    ));

    // Send updated messages to Supabase in background
    // NOTE: we append to current user's messages array and save that row (you already used this model)
    try {
      // fetch current user's messages fresh first (to avoid overwriting others)
      const { data: userRow, error: userFetchError } = await supabase
        .from('volunteers')
        .select('messages')
        .eq('email', currentUser.email)
        .maybeSingle();

      if (userFetchError) {
        console.error('Error fetching current user messages before update:', userFetchError);
        return;
      }

      const existing = Array.isArray(userRow?.messages) ? userRow.messages : [];
      const updatedMessages = [...existing, newMessageWithSentiment];

      const { data, error } = await supabase
        .from("volunteers")
        .update({ messages: updatedMessages })
        .eq("email", currentUser.email)
        .select("messages");

      if (error) console.error("Error updating messages:", error.message);
      else console.log('Saved message to DB for user:', currentUser.email);
    } catch (err) {
      console.error("Unexpected error while updating messages:", err);
    }
  };


  return (
    <div className='homepageBody'>
      {/* Display all messages */}
      <div className='messagesBox'>
        {messages.length === 0 && <p>Loading messages...</p>}
        {messages.map((msg, idx) => {
          const date = msg.timestamp ? new Date(msg.timestamp) : null;
          const dateStr = date ? date.toLocaleDateString() : '';
          const timeStr = date ? date.toLocaleTimeString() : '';
          const myBubbleClass = msg.userEmail === currentUser?.email ? 'myBubble' : '';
          return (
            <div className={`messageBubble${myBubbleClass}`} key={idx}>
              <strong>{msg.userEmail === currentUser?.email ? 'Me' : msg.userEmail}</strong> — <span style={{ color: '#666' }}>{dateStr} {timeStr}</span>:
              <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>{msg.text}</pre>
            </div>
          );
        })}
      </div>

      <div className="inputBox">
        <input
          className="inputBoxText"
          type="text"
          placeholder='Type your message here'
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
        />
        <button className="inputBoxButton" onClick={handleSendMessage}>❃</button>
      </div>
    </div>
  );
}

export default Chat;
