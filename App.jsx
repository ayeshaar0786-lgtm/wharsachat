import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import ChatRoom from "./components/ChatRoom";
import "./app.css";

const SOCKET_URL = "https://wharsachat-production.up.railway.app";

export default function App() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [joined, setJoined] = useState(false);
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    const chatSocket = io(SOCKET_URL);
    setSocket(chatSocket);

    chatSocket.on("connect", () => {
      setConnected(true);
      setConnectionError("");
      console.log("Connected to chat server");
    });

    chatSocket.on("connect_error", (error) => {
      setConnected(false);
      setConnectionError(
        "Cannot connect to the chat server. Check that it is running."
      );
      console.error("Socket connection error:", error.message);
    });

    chatSocket.on("disconnect", () => {
      setConnected(false);
      console.log("Disconnected from chat server");
    });

    return () => {
      chatSocket.disconnect();
    };
  }, []);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanUsername = username.trim();
    const cleanRoom = room.trim();

    if (!connected || !socket || !cleanUsername || !cleanRoom) return;

    socket.emit("join_room", {
      username: cleanUsername,
      room: cleanRoom,
    });

    setUsername(cleanUsername);
    setRoom(cleanRoom);
    setJoined(true);
  }

  function handleLeave() {
    socket?.emit("leave_room");
    setJoined(false);
    setUsername("");
    setRoom("");
  }

  if (joined) {
    return (
      <ChatRoom
        username={username}
        room={room}
        socket={socket}
        onLeave={handleLeave}
      />
    );
  }

  return (
    <main className="join-group-container">
      <form className="join-group-form" onSubmit={handleSubmit}>
        <h1>Join a Chat Group</h1>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Enter your username"
          maxLength={30}
          required
        />

        <label htmlFor="room">Group name</label>
        <input
          id="room"
          type="text"
          value={room}
          onChange={(event) => setRoom(event.target.value)}
          placeholder="Enter a group name"
          maxLength={50}
          required
        />

        {connectionError && (
          <p className="connection-error" role="alert">
            {connectionError}
          </p>
        )}

        <button type="submit" disabled={!connected}>
          {connected ? "Join Chat" : "Connecting…"}
        </button>
      </form>
    </main>
  );
}