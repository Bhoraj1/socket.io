import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
const PORT = 4000;
const JWT_SECRET = "ramramram";

const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.get("/login", (req, res) => {
  const token = jwt.sign({ _id: "ramramram", expiresIn: "1h" }, JWT_SECRET);
  res
    .cookie("me_token", token, {
      httpOnly: false,
      secure: true,
      sameSite: "none",
    })
    .json({
      message: "Login Success",
    });
});

//middleware of socket.io
io.use((socket, next) => {
  cookieParser()(socket.request, socket.request.res, (err) => {
    if (err) return next(err);
    const token = socket.request.cookies.me_token;

    if (!token) return next(new Error("Authentication error"));
    const decoded = jwt.verify(token, JWT_SECRET);
    next();
  });
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  socket.on("message", ({ room, messages }) => {
    console.log({ room, messages });
    // io.emit("welcome", messages);
    // socket.broadcast.emit("welcome", messages);// for all users
    socket.to(room).emit("receive-message", messages); // for specific user
  });

  socket.on("join-room", (room) => {
    // for joining multiple user(not all)
    socket.join(room);
    console.log(`User with ID: ${socket.id} joined room: ${room}`);
  });

  // socket.emit("welcome", `Hello to the socket`);
  // socket.broadcast.emit("welcome", `${socket.id} join the server`);

  // socket.on("disconnect", () => {
  //   console.log("User disconnected", socket.id);
  // });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
