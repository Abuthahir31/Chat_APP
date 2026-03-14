import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import axios from "axios";
import "./Auth.css";

const socket = io("http://localhost:5000");

function Chat() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [joined, setJoined] = useState(false);

  const email = localStorage.getItem("email");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const join = () => {
    socket.emit("joinGroup", email);
    setJoined(true);
  };

  // Load saved messages from DB on mount
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/messages");
        setMessages(res.data);
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    };
    fetchMessages();
  }, []);

  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("users", (u) => {
      setUsers(u);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("users");
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const send = () => {
    if (!text.trim()) return;
    socket.emit("sendMessage", {
      user: email,
      text,
    });
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") send();
  };

  const getInitial = (email) => {
    return email ? email.charAt(0).toUpperCase() : "?";
  };

  // ── Waiting / Join Screen ──
  // Chat ONLY activates when 3+ users have joined
  if (users.length < 3) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ maxWidth: 460 }}>
          <div className="auth-logo">
            <div className="auth-logo-icon">💬</div>
            <h1>ChatApp</h1>
            <p>General Group Chat</p>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              marginTop: 28,
            }}
          >
            {!joined ? (
              <>
                <p
                  className="auth-subheading"
                  style={{ margin: 0, fontSize: 14 }}
                >
                  Join the group to start chatting
                </p>
                <button className="auth-btn" onClick={join}>
                  ⚡ Join Group
                </button>
              </>
            ) : (
              <>
                <div className="chat-waiting-icon">⏳</div>
                <p
                  className="auth-subheading"
                  style={{ margin: 0, fontSize: 14 }}
                >
                  Waiting for others to join…
                </p>
                <p
                  className="auth-subheading"
                  style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}
                >
                  Chat will activate once 3 users have joined
                </p>
                <div className="chat-user-count">
                  👥 {users.length} / 3 users joined
                </div>
              </>
            )}
          </div>

          {users.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                  marginBottom: 10,
                }}
              >
                Online now
              </p>
              <ul className="chat-user-list">
                {users.map((u, i) => (
                  <li key={i} className="chat-user-item">
                    <div className="chat-user-avatar">{getInitial(u)}</div>
                    <span className="chat-user-name">{u}</span>
                    <span className="chat-user-status"></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Full Chat Screen ──
  return (
    <div className="chat-page">
      {/* Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>💬 ChatApp</h2>
          <p>General Group</p>
        </div>
        <div className="chat-sidebar-section">
          <h3>Online — {users.length}</h3>
          <ul className="chat-user-list">
            {users.map((u, i) => (
              <li key={i} className="chat-user-item">
                <div className="chat-user-avatar">{getInitial(u)}</div>
                <span className="chat-user-name">{u}</span>
                <span className="chat-user-status"></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Chat */}
      <div className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <h2>General Group</h2>
            <p>{users.length} members online</p>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <div className="chat-empty-icon">💬</div>
              <h3>No messages yet</h3>
              <p>Be the first to say something!</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`chat-message ${
                  m.user === email ? "own" : ""
                }`}
              >
                <div className="chat-message-avatar">
                  {getInitial(m.user)}
                </div>
                <div className="chat-message-content">
                  <div className="chat-message-sender">{m.user}</div>
                  <p className="chat-message-text">{m.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="chat-input-bar">
          <input
            className="chat-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message…"
          />
          <button className="chat-send-btn" onClick={send} title="Send">
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;