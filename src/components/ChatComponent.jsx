import { Link, useParams } from "react-router-dom";
import MicrophoneIcon from "../assets/microphone (1).png";
import SearchIcon from "../assets/up-arrow.png";
import MuteMicrophone from "../assets/mutemicrophone.png";
import { useEffect, useState, useRef } from "react";
import { GoogleGenAI } from "@google/genai";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

const ChatComponent = () => {
  const { id } = useParams();
  const [user_input, setUserInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const { transcript, listening, resetTranscript } = useSpeechRecognition();
  const chatEndRef = useRef(null);

  const ai = new GoogleGenAI({
    apiKey: "AIzaSyDaB4T3Q591XttMBycctD3okG8Yi0rpy4w", // apna API key lagaiye
  });

  // 🔹 Load chat history
  useEffect(() => {
    const saved = localStorage.getItem(`chat_${id}`);
    setMessages(saved ? JSON.parse(saved) : []);
  }, [id]);

  // 🔹 Update input when transcript changes
  useEffect(() => {
    if (transcript) setUserInput(transcript);
  }, [transcript]);

  // 🔹 Auto-submit when mic stops listening
  useEffect(() => {
    if (!listening && transcript.trim()) {
      handleSubmit();
    }
  }, [listening]);

  // 🔹 Auto scroll to bottom when new message appears
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // 🔹 Handle Submit
  async function handleSubmit(e) {
    if (e) e.preventDefault();
    if (!user_input.trim()) return;

    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: user_input,
        config: {
          systemInstruction:
            "You are a chatbot created, developed, made, trained by Amit Kumar",
        },
      });

      const newMessages = [
        ...messages,
        { user: user_input, bot: response.text },
      ];

      setMessages(newMessages);
      localStorage.setItem(`chat_${id}`, JSON.stringify(newMessages));
      setUserInput("");
      resetTranscript();
    } catch (error) {
      console.error("AI Error:", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="h-screen relative w-full bg-[#f8f8f8] flex flex-col">
      {/* Header */}
      <div className="w-full p-4 flex justify-between items-center bg-white shadow-sm">
        <h2 className="text-xl font-semibold cursor-pointer">AmAI</h2>
        <Link to="/chat" className="text-lg text-blue-600 hover:underline">
          Go to new chat
        </Link>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 pb-36 flex flex-col gap-6">
        {messages.map((msg, i) => (
          <div key={i} className="flex flex-col gap-4">
            {/* User message */}
            <div className="flex justify-end">
              <div className="max-w-[70%] bg-amber-200 text-gray-900 rounded-2xl px-4 py-3 shadow-md break-words">
                {msg.user}
              </div>
            </div>

            {/* Bot message */}
            <div className="flex justify-start">
              <div className="max-w-[70%] bg-white border text-gray-900 rounded-2xl px-4 py-3 shadow-sm">
                {msg.bot}
              </div>
            </div>
          </div>
        ))}

        {/* Loading dots animation */}
        {loading && (
          <div className="flex justify-start items-center space-x-2 px-3">
            <span className="w-3 h-3 bg-emerald-700 rounded-full animate-bounce"></span>
            <span
              className="w-3 h-3 bg-amber-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.15s" }}
            ></span>
            <span
              className="w-3 h-3 bg-red-700 rounded-full animate-bounce"
              style={{ animationDelay: "0.3s" }}
            ></span>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSubmit}
        className="absolute bottom-0 left-0 w-full bg-white border-t shadow-md px-6 py-4 flex items-center gap-3"
      >
        <input
          type="text"
          value={user_input}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="What's on your mind?"
          className="flex-1 text-lg py-3 px-4 border rounded-full outline-none bg-gray-50"
        />

        {/* 🎤 Microphone Button */}
        <button
          type="button"
          className="p-3 bg-gray-100 rounded-full hover:bg-gray-200"
        >
          {listening ? (
            <img
              src={MuteMicrophone}
              alt="Stop listening"
              className="w-5"
              onClick={SpeechRecognition.stopListening}
            />
          ) : (
            <img
              src={MicrophoneIcon}
              alt="Start listening"
              className="w-6"
              onClick={() =>
                SpeechRecognition.startListening({
                  continuous: false,
                  language: "en-IN",
                })
              }
            />
          )}
        </button>

        {/* 📨 Submit Button */}
        <button
          type="submit"
          className="p-3 bg-amber-400 rounded-full hover:bg-amber-500 transition"
        >
          <img src={SearchIcon} alt="search-icon" className="w-5" />
        </button>
      </form>
    </section>
  );
};

export default ChatComponent;
