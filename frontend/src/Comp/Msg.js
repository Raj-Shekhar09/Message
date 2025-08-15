import React, { useEffect, useRef, useContext, useState } from "react";
import { io } from "socket.io-client";
import Ct from "./Ct";
import "./Msg.css";
import axios from "axios";

const Msg = () => {
  const { store } = useContext(Ct);
  const [clients, setClients] = useState(0);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingFeedback, setTypingFeedback] = useState("");
  const [socket, setSocket] = useState(null);
  const [error, setError] = useState("");
  const messageContainerRef = useRef(null);

  const name = store?.name || "Guest";
  const token = store?.token;
  const userId = store?.userId;

  // Fetch message history
  useEffect(() => {
    const v2=process.env.REACT_APP_BASE_URL;
    if (token) {
      axios
        .get(`http://localhost:${v2}/messages`)
        .then((res) => {
          setMessages(
            res.data.map((msg) => ({
              name: msg.name,
              message: msg.message,
              dateTime: new Date(msg.dateTime),
              self: msg.userId === userId,
            }))
          );
        })
        .catch((err) => {
          console.error("Error fetching messages:", err.message);
          setError("Failed to load message history");
        });
    }
  }, [token, userId]);

  // Initialize socket
  useEffect(() => {
    const v3=process.env.REACT_APP_BASE_URL;
    if (token) {
      // Explicitly set the URL without trailing slash
      const socketUrl = (process.env.REACT_APP_API_BASE_URL || `http://localhost:${v3}`).replace(/\/$/, "");
      console.log("Attempting to connect to Socket.IO URL:", socketUrl); // Debug URL

      const newSocket = io(socketUrl, {
        path: "/socket.io", // Explicitly set path
        auth: { token },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on("connect", () => {
        console.log("Socket connected successfully to namespace '/'");
        setError("");
      });

      newSocket.on("connect_error", (err) => {
        console.error("Socket connection error:", err.message);
        setError(`Failed to connect to chat server: ${err.message}`);
      });

      newSocket.on("clients-total", (data) => {
        console.log("Received clients-total:", data);
        setClients(data);
      });

      newSocket.on("chat-message", (data) => {
        console.log("Received chat-message:", data);
        setMessages((prev) => [...prev, { ...data, self: false }]);
        setTypingFeedback("");
      });

      newSocket.on("feedback", (data) => {
        console.log("Received feedback:", data);
        setTypingFeedback(data.feedback);
      });

      setSocket(newSocket);

      return () => {
        console.log("Disconnecting socket");
        newSocket.disconnect();
        newSocket.off();
      };
    } else {
      console.error("No token available - user not logged in");
      setError("Please log in to use the chat");
    }
  }, [token]);

  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [messages, typingFeedback]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim() || !socket) {
      setError("Cannot send message: Not connected or empty message");
      return;
    }

    const data = {
      name,
      message,
      dateTime: new Date(),
    };

    console.log("Sending message:", data); // Debug sent message
    socket.emit("message", data);
    setMessages((prev) => [...prev, { ...data, self: true }]);
    setMessage("");
    socket.emit("feedback", { feedback: "" });
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit("feedback", { feedback: `✍️ ${name} is typing a message` });
    }
  };

  const handleBlur = () => {
    if (socket) {
      socket.emit("feedback", { feedback: "" });
    }
  };

  return (
    <div className="chat-container">
      <div className="header">
        <h1>Chat 💬</h1>
        <h3 id="client-total">Online members: {clients}</h3>
      </div>
      {error && <div className="error">{error}</div>}
      <ul id="message-container" ref={messageContainerRef}>
        {messages.map((msg, idx) => (
          <li key={idx} className={msg.self ? "message-right" : "message-left"}>
            <div className="message">
              {msg.message}
              <span>
                {msg.name} • {new Date(msg.dateTime).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </li>
        ))}
        {typingFeedback && (
          <li className="message-feedback">
            <p className="feedback">{typingFeedback}</p>
          </li>
        )}
      </ul>
      <form id="message-form" onSubmit={handleSend}>
        <input
          type="text"
          id="message-input"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleTyping}
          onBlur={handleBlur}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default Msg;