// src/config/socket.js
const socketConfig = {
  url: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
};

export default socketConfig;