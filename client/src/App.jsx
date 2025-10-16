import { useEffect } from "react";
import { io } from "socket.io-client";
import {
  Box,
  Button,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
const App = () => {
  const socket = io("http://localhost:4000", {
    withCredentials: true,
  });

  const [messages, setMessages] = useState("");
  const [room, setRoom] = useState("");
  const [socoketId, setSocketId] = useState("");
  const [messageReceived, setMessageReceived] = useState([]);
  const handleSubmit = (e) => {
    e.preventDefault();
    socket.emit("message", { messages, room });
    setMessages("");
  };

  useEffect(() => {
    socket.on("connect", () => {
      console.log("connected", socket.id);
      setSocketId(socket.id);

      socket.on("welcome", (s) => {
        console.log("welcome", s);
      });

      socket.on("receive-message", (data) => {
        setMessageReceived((prev) => [...prev, data]);
      });
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <Container maxWidth="sm">
      <Box sx={{ height: 200 }} />
      <Typography variant="h6">{socoketId}</Typography>

      <form onSubmit={handleSubmit}>
        <TextField
          value={messages}
          onChange={(e) => setMessages(e.target.value)}
          label="Message"
          fullWidth
        />
        <TextField
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          label="Room"
          fullWidth
        />
        <Button type="submit" variant="contained" color="primary">
          Send
        </Button>
      </form>
      <Stack>
        {messageReceived.map((message, index) => (
          <Typography key={index}>{message}</Typography>
        ))}
      </Stack>
    </Container>
  );
};

export default App;
