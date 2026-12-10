class RoomManager {
    // Constructor
    constructor() {
        this.rooms = {};
        this.userRoomMap = {};
    }
    // Generate a 10 digit code
    generateCode() {
        return Math.random().toString(36).substring(2, 12).toUpperCase();
    }
    // Create a room
    createRoom() {
        // Check that room code does not exist.
        let code;
        do {
            code = this.generateCode();  
        } while (this.rooms[code]);
        
        // Create users object
        this.rooms[code] = {
            users: {}
        };
        return code;
    }
    // Adds users to the room
    addUser(roomCode, username, socketId) {
        this.rooms[roomCode].users[socketId] = username;
        this.userRoomMap[socketId] = roomCode;
    }
    // Remove user from room
    removeUser(socketId) {
        const roomCode = this.userRoomMap[socketId];
        if (!roomCode) return null;
        delete this.rooms[roomCode].users[socketId];
        delete this.userRoomMap[socketId];
        return roomCode;
    }
    // find room for validation
    getRoom(roomCode) {
        return this.rooms[roomCode];
    }
    // delete room from object entirely    
    deleteRoom(roomCode) {
        delete this.rooms[roomCode];
    }
}

module.exports = new RoomManager();