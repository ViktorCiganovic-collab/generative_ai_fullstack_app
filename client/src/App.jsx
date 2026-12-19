import { useState } from 'react'
import axios from 'axios';
import { TypeAnimation } from 'react-type-animation';
import './App.css'
import { Loader2, Type } from "lucide-react";
import { Bot } from "lucide-react";

function App() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userMessage = {role: 'user', content: prompt};
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setPrompt("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/ask", {
        messages: updatedMessages,
      });
      //We use spread operator from javascript to combine previous messages array with the latest message. Same format
      setMessages((prev) => [...prev, { role: "assistant", content: res.data.reply}]);
    } 
    
    catch (err) {      
      console.error(err);
      if (err.response) {
      const status = err.response.status; 
      
      switch (status) {
      case 400: 
      setError("The message is unclear. Check what you write");
      break;

      case 401:
      setError("API key not valid - 401");
      break;

      case 404:
      setError("AI not available on server - 404");
      break;

      case 429:
      setError("Rate limitation - AI server is currently overloaded. Wait a couple of seconds and try again");
      break; 

      default: 
      setError("Error on server - 500");
      }
      }
    } finally {
      setLoading(false);
    }
  };


  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2 style={{color: "white"}}> 🤖 Ask a question 🤖</h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px" }} className="inputField">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask the AI anything..."
          style={{ flex: 1, padding: "10px" }}
        />
        <button type="submit" disabled={loading} style={{ padding: "10px 16px" }}>
          {loading ? (<Loader2 className="h-4 w-4 loader-spin" />) : "Send"}
        </button>
      </form>

      {error && (
      <div className='ai-reply-wrapper' style={{ color: "white", margin: "40px auto"}}>
        {error}
      </div>
      )}
<div style={{ marginTop: "20px", borderRadius: "6px", whiteSpace: "pre-wrap" }} className='ai-reply-wrapper'>
     {messages
  .filter((msg) => msg.role !== 'system')
  .map((msg, index, arr) => {
    const isLastAi = msg.role === 'assistant' && index === arr.length - 1;

    return (
      <p key={index}>
        <strong style={{ color: "white", fontSize: "24px" }}>
          {msg.role === 'user' ? 'You' : 'AI'}:{" "}
        </strong>
        {isLastAi ? (
          <TypeAnimation
            key={msg.content}
            sequence={[msg.content]}
            cursor={false}
            className='ai-reply'
            speed={75}
          />
        ) : (
          <span className='ai-reply'>{msg.content}</span>
        )}
      </p>
    );
  })}
    </div>
    </div>
  );
}

export default App;

