import { useState } from 'react'
import axios from 'axios';
import { TypeAnimation } from 'react-type-animation';
import './App.css'
import { Loader2, Type, Square, CircleStop } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Send } from "lucide-react";

 function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}
    >
      <strong style={{ color: 'white', fontSize: '24px' }}>AI:</strong>
      <div style={{ display: 'flex', gap: '5px', padding: '6px 10px' }}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#a78bfa',
              display: 'inline-block',
            }}
            animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function App() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [isStopped, setIsStopped] = useState(false);

  function handleStop() {  
  setIsStopped(true);
  setLoading(false);
}
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsStopped(false);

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
        <button type="submit" disabled={loading}>
          {loading ? (<Loader2 className="h-4 w-4 loader-spin" />) : (<Send size={18} />)}
        </button>
        {loading && (<button className='stop-button' onClick={handleStop}><Square size={18} /></button>)}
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
        {isLastAi && isStopped ? (<span className="ai-reply" style={{ color: "#FF9500" }}>
        You stopped the response.
      </span>) : isLastAi ? (          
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

    <AnimatePresence>
          {loading && !isStopped && <TypingIndicator key="typing" />}
        </AnimatePresence>
    </div>
    </div>
  );
}

export default App;

