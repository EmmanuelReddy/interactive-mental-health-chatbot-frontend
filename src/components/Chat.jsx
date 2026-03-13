import { useState } from "react";
import API from "../api/api";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) {
      return;
    }

    const nextMessages = [...messages, { role: "user", text: trimmedMessage }];

    setMessages(nextMessages);
    setMessage("");
    setLoading(true);

    try {
      const res = await API.post("/chat", {
        message: trimmedMessage,
        history: nextMessages,
      });

      const botMsg = {
        role: "bot",
        text: res.data.reply,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("API error:", err);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "I couldn't reach the support service right now. Please try again.",
        },
      ]);
    }

    setLoading(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col space-y-4">
          {messages.length === 0 && (
            <div className="rounded-2xl bg-white p-6 text-gray-600 shadow-sm">
              Talk about how you're feeling. I'll respond with supportive, mental
              health-focused guidance.
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={`${msg.role}-${index}`}
              className={`max-w-lg rounded-2xl p-4 shadow-sm ${
                msg.role === "user"
                  ? "ml-auto bg-blue-500 text-white"
                  : "bg-white text-gray-900"
              }`}
            >
              {msg.text}
            </div>
          ))}

          {loading && (
            <div className="w-32 rounded-2xl bg-white p-4 text-gray-500 shadow-sm">
              Typing...
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 bg-white p-4">
        <div className="mx-auto flex w-full max-w-4xl gap-2">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 rounded-xl border border-gray-300 p-3 outline-none transition focus:border-blue-500"
            placeholder="Talk about how you're feeling..."
          />

          <button
            onClick={sendMessage}
            disabled={loading}
            className="rounded-xl bg-blue-500 px-5 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
