from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from bson import ObjectId

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient("mongodb+srv://shwetha:Saritha%402001@cluster0.2dyklnw.mongodb.net/?retryWrites=true&w=majority")

db = client["roomdb"]
bookings = db["bookings"]
users = db["users"]

# LOGIN (AUTO REGISTER IF NOT EXISTS)
@app.post("/login")
def login(data: dict):
    user = users.find_one({"username": data["username"]})

    if user:
        if user["password"] == data["password"]:
            return {"status": "success"}
        else:
            return {"status": "fail"}
    else:
        # auto create user
        users.insert_one(data)
        return {"status": "success"}

# CHECK USER
def valid_user(username):
    return users.find_one({"username": username})

# BOOK ROOM
@app.post("/book")
def book(data: dict):
    if not valid_user(data["name"]):
        return {"status": "fail", "msg": "Login required"}

    existing = bookings.find_one({
        "room": data["room"],
        "date": data["date"]
    })

    if existing:
        return {"status": "fail", "msg": "Room already booked"}

    bookings.insert_one(data)
    return {"status": "success"}

# GET BOOKINGS
@app.get("/get")
def get_data():
    result = []
    for item in bookings.find():
        item["_id"] = str(item["_id"])
        result.append(item)
    return result

# DELETE (ONLY OWNER)
@app.delete("/delete/{id}/{user}")
def delete(id: str, user: str):
    booking = bookings.find_one({"_id": ObjectId(id)})

    if booking["name"] != user:
        return {"status": "unauthorized"}

    bookings.delete_one({"_id": ObjectId(id)})
    return {"status": "success"}