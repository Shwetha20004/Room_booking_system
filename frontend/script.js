const API = "http://127.0.0.1:8000";

// LOGIN
async function loginUser() {
    let u = document.getElementById("username").value;
    let p = document.getElementById("password").value;

    let res = await fetch(API + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, password: p })
    });

    let data = await res.json();

    if (data.status === "success") {
        localStorage.setItem("user", u);
        alert("Login successful!");
        window.location.href = "index.html";
    } else {
        alert("Wrong password!");
    }
}

// LOGOUT
function logout() {
    localStorage.removeItem("user");
    alert("Logged out!");
    window.location.href = "login.html";
}

// CHECK USER
function checkUser() {
    let user = localStorage.getItem("user");

    if (!user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return false;
    }
    return true;
}

// BOOK NAV
function goBook() {
    if (!checkUser()) return;
    window.location.href = "book.html";
}

// BOOK ROOM
async function bookRoom() {
    if (!checkUser()) return;

    let user = localStorage.getItem("user");
    let room = document.getElementById("room").value;
    let date = document.getElementById("date").value;

    let res = await fetch(API + "/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: user, room, date })
    });

    let data = await res.json();

    if (data.status === "fail") {
        alert(data.msg);
    } else {
        alert("Booked!");
    }
}

// LOAD BOOKINGS
async function loadData() {
    if (!checkUser()) return;

    let user = localStorage.getItem("user");

    let res = await fetch(API + "/get");
    let data = await res.json();

    let out = "";
    data.forEach(i => {
        out += `
        <div>
        ${i.name} - Room ${i.room}
        ${i.name === user
                ? `<button onclick="deleteBooking('${i._id}')">Cancel</button>`
                : `<span style="color:red;">Not allowed</span>`
            }
        </div>`;
    });

    document.getElementById("data").innerHTML = out;
}

// DELETE
async function deleteBooking(id) {
    let user = localStorage.getItem("user");

    let res = await fetch(API + "/delete/" + id + "/" + user, { method: "DELETE" });
    let data = await res.json();

    if (data.status === "unauthorized") {
        alert("Not allowed!");
    } else {
        alert("Cancelled!");
        loadData();
    }
}

// AUTO LOAD
if (window.location.pathname.includes("view.html")) {
    loadData();
}