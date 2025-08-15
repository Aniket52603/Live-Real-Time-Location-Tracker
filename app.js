const express = require('express');
const app = express();
const http = require('http');
const path = require('path');
const socketio = require('socket.io');

const server = http.createServer(app);
const io = socketio(server);

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, "public")));

const activeUsers = {};

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.emit("existing-users", activeUsers);

    socket.on("send-location", (data) => {
        activeUsers[socket.id] = data;
        io.emit("receive-location", { id: socket.id, ...data });
    });

    socket.on("disconnect", () => {
        delete activeUsers[socket.id];
        io.emit("user-disconnected", { id: socket.id });
        console.log("User disconnected:", socket.id);
    });
});

app.get("/", (req, res) => {
    res.render("index");
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});