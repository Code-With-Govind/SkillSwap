# SkillSwap

SkillSwap is a full-stack web application designed for users to connect and exchange skills. With features like real-time communication, secure authentication, and a modern responsive interface, SkillSwap makes finding and sharing knowledge easier than ever.

## 🚀 Features

- **Modern User Interface**: Built with React, Vite, and TailwindCSS for a beautiful and responsive user experience.
- **Secure Authentication**: Robust user authentication and authorization using JSON Web Tokens (JWT) and bcrypt.
- **Real-Time Communication**: Integrated `socket.io` for live interactions and messaging between users.
- **Media Uploads**: Secure file handling using `multer`.
- **RESTful API**: Well-structured Express backend with robust error handling, validation, and security middleware (`helmet`, `cors`).
- **Database Integration**: MongoDB integration via Mongoose for flexible and scalable data storage.

## 🛠️ Tech Stack

### Client
- **React 18** (Bootstrapped with Vite)
- **TailwindCSS** (for fast and beautiful styling)
- **React Router v6** (Client-side routing)
- **Socket.io-client** (Real-time events)
- **Axios** (HTTP requests)
- **Lucide React** (Iconography)

### Server
- **Node.js & Express.js**
- **MongoDB & Mongoose** (Database and ORM)
- **Socket.io** (WebSockets)
- **JWT** (Authentication)
- **Multer** (File Uploads)

---

## 💻 Getting Started

### Prerequisites
Make sure you have Node.js and MongoDB installed on your local machine.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Code-With-Govind/SkillSwap.git
   cd SkillSwap
   ```

2. **Setup the Backend (Server)**
   ```bash
   cd server
   npm install
   ```
   Create a `.env` file in the `server` directory and add your environment variables (e.g., `MONGO_URI`, `JWT_SECRET`, `PORT`).
   ```bash
   npm run dev
   ```

3. **Setup the Frontend (Client)**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```

4. **Open in Browser**
   Open your browser and navigate to the local server URL provided by Vite (usually `http://localhost:5173`).

---

## 🤝 Contributing
Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

## 📝 License
This project is open source and available under the MIT License.
