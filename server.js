// Imports
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const roomManager = require("./roomManger.js");

console.log(roomManager);
// Create app
const app = express();
app.use(express.static('public'));

// Create server
const server = http.createServer(app);
// Attach socket io 
const io = new Server(server);

// use statiuc files from public
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/html/index.html");
});

// create connection
io.on("connection", (socket) => {
    console.log("User connected:"+socket.id);
    console.log(roomManager.rooms)

    socket.on("createRoom", (username, callback) => {
        const roomCode = roomManager.createRoom();
        roomManager.addUser(roomCode, username, socket.id);
        socket.join(roomCode);
        const room = roomManager.getRoom(roomCode);
        callback({ roomCode, users: room.users });

        io.to(roomCode).emit("roomUpdate", room.users);
        console.log("Room Created");
        console.log(roomManager.rooms);
    });

    socket.on("joinRoom", ({roomCode, username}, callback) => {
        console.log(roomCode, username)
        console.log(roomManager.rooms);
        const room = roomManager.getRoom(roomCode);
        
        if (!room) {
            if (typeof callback === "function") {
                return callback({ error: "room does not exist" });
            }
        }
        roomManager.addUser(roomCode, username, socket.id);
        socket.join(roomCode);

        if (typeof callback === "function") {
            callback({ users: room.users });
        }

        io.to(roomCode).emit("roomUpdate", room.users);
    });

    socket.on("leaveRoom", (roomCode) => {
        roomManager.removeUser(socket.id);

        socket.leave(roomCode);

        const room = roomManager.getRoom(roomCode);

        if (room) {
            io.to(roomCode).emit("roomUpdate", room.users);
        }

        if (Object.keys(room.users).length === 0) {
            console.log("Deleting empty room:", roomCode);
            roomManager.deleteRoom(roomCode)
        }
        console.log(roomManager.rooms)
    });

    socket.on("disconnect", () => {
        const roomCode = roomManager.removeUser(socket.id);
        if (!roomCode) return;

        const room = roomManager.getRoom(roomCode);
        if (!room) return;

        console.log(Object.keys(room.users).length)
        io.to(roomCode).emit("roomUpdate", room.users);

        if (Object.keys(room.users).length === 0) {
            console.log("Deleting empty room:", roomCode);
            roomManager.deleteRoom(roomCode)
        }
        console.log(roomManager.rooms)
    });
});

// check for connection from server
server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});

