// server.js or index.js
// Updated with end-stream handler

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true
}));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Store active streams
const activeStreams = new Map();

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  // Host starts a stream
  socket.on('host-start-stream', ({ userName }) => {
    const streamId = `stream-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    
    activeStreams.set(streamId, {
      id: streamId,
      hostId: socket.id,
      hostName: userName,
      viewers: new Set(),
      active: true
    });

    socket.join(streamId);
    socket.emit('stream-created', { streamId });
    console.log(`📡 Stream created: ${streamId} by ${userName}`);
  });

  // Viewer joins a stream
  socket.on('viewer-join-stream', ({ streamId, userName }) => {
    const stream = activeStreams.get(streamId);
    
    if (!stream || !stream.active) {
      socket.emit('error', { message: 'Stream not found' });
      return;
    }

    stream.viewers.add(socket.id);
    socket.join(streamId);
    
    socket.emit('joined-stream', {
      hostId: stream.hostId,
      hostName: stream.hostName,
      streamId
    });

    // Notify host of new viewer
    io.to(stream.hostId).emit('new-viewer', {
      viewerId: socket.id,
      viewerName: userName
    });

    // Update viewer count
    io.to(streamId).emit('viewer-count', stream.viewers.size);
  });

  // End stream
  socket.on('end-stream', ({ streamId }) => {
    const stream = activeStreams.get(streamId);
    if (stream && stream.hostId === socket.id) {
      io.to(streamId).emit('stream-ended');
      activeStreams.delete(streamId);
      console.log(`🔴 Stream ended: ${streamId}`);
    }
  });

  // WebRTC signaling
  socket.on('offer', ({ to, offer }) => {
    io.to(to).emit('offer', { from: socket.id, offer });
  });

  socket.on('answer', ({ to, answer }) => {
    io.to(to).emit('answer', { from: socket.id, answer });
  });

  socket.on('ice-candidate', ({ to, candidate }) => {
    io.to(to).emit('ice-candidate', { from: socket.id, candidate });
  });

  // Chat
  socket.on('chat-message', ({ streamId, message }) => {
    io.to(streamId).emit('chat-message', message);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
    
    for (const [streamId, stream] of activeStreams.entries()) {
      if (stream.hostId === socket.id) {
        io.to(streamId).emit('stream-ended');
        activeStreams.delete(streamId);
        console.log(`🔴 Stream ended on disconnect: ${streamId}`);
      } else if (stream.viewers.has(socket.id)) {
        stream.viewers.delete(socket.id);
        io.to(streamId).emit('viewer-count', stream.viewers.size);
      }
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}`);
});