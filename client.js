const socket = io();
let currentRoom = null;
let username = null;
let latestUsers = null;

async function loadPage(page) {
  const res = await fetch(`/html/${page}.html`);
  const html = await res.text();

  document.getElementById("app").innerHTML = html;
}

// client-side
const createRoom = () => {
    username = document.getElementById("username").value;
    if (username) {
        socket.emit("createRoom", username, (res) => {
            currentRoom = res.roomCode;
            loadPage("room").then(() => {
                document.getElementById("currentRoom").innerText = currentRoom;
                renderUsers(res.users);
            });
        });
    } else {
        displayMsg("Please enter a username", "error")
    }      
}

const joinRoom = () => {
    let roomCode = document.getElementById("roomCode").value;
    username = document.getElementById("username").value;
    if (!roomCode) {
        displayMsg("Please enter a valid room code", "error");
        return;
    } 
    if (!username) {
        displayMsg("Please enter a valid username", "error");
        return;
    }
    socket.emit("joinRoom", {roomCode, username}, (res) => {
        if (res.error) {
            console.log("Error:", res.error);
            displayMsg(res.error, "error")
        } else {
            console.log("Joined successfully!");
            displayMsg("Joined success", "success")
            loadPage("room").then(() => {
                document.getElementById("currentRoom").innerText = roomCode;
                renderUsers(res.users);
            });
        }
    });
}

const leaveRoom = () => {
    if (!currentRoom) return;

    socket.emit("leaveRoom", currentRoom);

    currentRoom = null;
    username = null;

    loadPage("lobby");
};


function renderUsers(users) {
    console.log("Rendering users:", users);
    const list = document.getElementById("userList");
    if (!list) return;

    list.innerHTML = "";

    Object.values(users).forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;
        list.appendChild(li);
    });
}

socket.on("roomUpdate", (users) => {
    latestUsers = users;
    renderUsers(latestUsers);
});

const displayMsg = (msg, type) => {
    let div = document.getElementById("msg");
    div.innerHTML = "";
    let txt = document.createElement("p")
    txt.textContent = msg;
    if (type == "error") {
        txt.classList.add("error");
    } else if (type == "success") {
        txt.classList.add("success")
    }
    div.appendChild(txt);
    div.classList.add("show");
} 

window.onload = () => {
  loadPage("lobby");
};

