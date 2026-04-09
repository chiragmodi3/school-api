# 📍 School Management API

A backend system built using Node.js, Express.js, and MySQL that allows users to add schools and retrieve a list of schools sorted by proximity to a given location.

## 🚀 Features

* ➕ Add new schools with location details
* 📍 Fetch schools sorted by nearest distance
* ✅ Input validation (type, range, required fields)
* 🌍 Distance calculation using Haversine formula
* ⚡ RESTful API design

## 🛠 Tech Stack

* Node.js
* Express.js
* MySQL
* dotenv
* CORS

## 📂 Project Structure

school-api/
│
├── db.js
├── server.js
├── .env
├── .gitignore
├── package.json
└── README.md

## 🌐 Live Deployment

### 🔗 Live API Base URL:
https://school-api-ilbk.onrender.com

### 📘 Swagger API Docs:
https://school-api-ilbk.onrender.com/api-docs

## ⚙️ Setup Instructions

### 1. Clone Repository

git clone https://github.com/chiragmodi3/school-api.git
cd school-api

### 2. Install Dependencies

npm install

### 3. Setup Environment Variables

Create `.env` file:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=school_db
PORT=5000

## 🗄 Database Setup

Run the following SQL:

```sql
CREATE DATABASE school_db;

USE school_db;

CREATE TABLE schools (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    address VARCHAR(255),
    latitude FLOAT,
    longitude FLOAT
);
```

## ▶️ Run Server

node server.js

Server will start at:
http://localhost:5000

# 📌 API Endpoints

## ➕ Add School

* Endpoint: `/addSchool`
* Method: POST

### Request Body:

```json
{
  "name": "ABC School",
  "address": "Bangalore",
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

### Response:

```json
{
  "message": "School added successfully"
}
```

## 📍 List Schools (Sorted by Distance)

* Endpoint: `/listSchools`
* Method: GET

### Example Request:

/listSchools?latitude=12.9716&longitude=77.5946

### Response:

```json
[
  {
    "id": 1,
    "name": "ABC School",
    "address": "Bangalore",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "distance": 0
  }
]
```

## 📐 Distance Calculation

This project uses the Haversine formula to calculate the geographical distance between two coordinates (latitude & longitude).

## ⚠️ Validations Implemented

* Required field validation
* Data type validation
* Latitude range (-90 to 90)
* Longitude range (-180 to 180)
* Invalid query handling

## 🎯 Future Improvements

* Authentication (JWT)
* MVC architecture
* Pagination
* Deployment (Render / Railway)

