const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configure CORS for your React app
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"]
  },
  transports: ['websocket', 'polling'],
  allowEIO3: true
});

// Enable CORS for Express
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    time: new Date(),
    message: 'Server is running'
  });
});

// ============= DATA STORES =============
const activeStreams = new Map(); // streamId -> stream info
const userSockets = new Map();   // socketId -> user info
const streamMessages = new Map(); // streamId -> messages

// ============= UPCOMING STREAMS DATA =============
const upcomingStreams = [
  {
    id: 1,
    title: "Midweek Bible Study",
    date: new Date(Date.now() + 2 * 86400000).toISOString(),
    description: "Deep dive into the Book of Romans with Q&A session",
    speaker: "Pastor Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=400"
  },
  {
    id: 2,
    title: "Youth Worship Night",
    date: new Date(Date.now() + 4 * 86400000).toISOString(),
    description: "Powerful worship and message for the youth",
    speaker: "Youth Pastor David",
    thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400"
  },
  {
    id: 3,
    title: "Sunday Worship Service",
    date: new Date(Date.now() + 7 * 86400000).toISOString(),
    description: "Weekly Sunday service with communion",
    speaker: "Pastor Michael Williams",
    thumbnail: "https://images.unsplash.com/photo-1438032005730-7792e3bf954b?w=400"
  }
];

// ============= UTILITY FUNCTIONS =============
function generateStreamId() {
  return `stream-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

// ============= SOCKET.IO CONNECTION HANDLER =============
io.on('connection', (socket) => {
  console.log('\n🔌 New client connected:', socket.id);
  console.log('Total connected clients:', io.engine.clientsCount);

  // Send initial data to new client
  socket.emit('connection-established', { 
    id: socket.id,
    message: 'Connected to signaling server'
  });
  
  socket.emit('upcomingStreams', upcomingStreams);

  // ============= HOST STARTS A STREAM =============
  socket.on('host-start-stream', (data) => {
    try {
      const { userName, userId, title, description } = data;
      const streamId = generateStreamId();
      
      console.log(`\n🎥 Host starting stream: ${streamId}`);
      console.log(`   Host name: ${userName}`);
      console.log(`   Stream title: ${title}`);

      // Store stream information
      activeStreams.set(streamId, {
        hostId: socket.id,
        hostName: userName,
        hostUserId: userId,
        viewers: new Set(),
        startedAt: new Date(),
        title: title || "Live Worship Service",
        description: description || "Join us for live worship and prayer",
        likes: 0,
        shares: 0
      });

      // Initialize messages for this stream
      streamMessages.set(streamId, []);

      // Store user information
      userSockets.set(socket.id, {
        userId,
        userName,
        streamId,
        role: 'host'
      });

      // Join socket room for this stream
      socket.join(streamId);

      // Confirm stream creation to host
      socket.emit('host-stream-created', { 
        streamId,
        message: 'Stream started successfully'
      });

      console.log(`✅ Stream created: ${streamId}`);
      
    } catch (error) {
      console.error('❌ Error starting stream:', error);
      socket.emit('error', { message: 'Failed to start stream' });
    }
  });

  // ============= VIEWER JOINS A STREAM =============
  socket.on('viewer-join-stream', (data) => {
    try {
      const { streamId, userName, userId } = data;
      
      console.log(`\n👤 Viewer joining: ${userName}`);
      console.log(`   Stream ID: ${streamId}`);

      // Check if stream exists
      const stream = activeStreams.get(streamId);
      
      if (!stream) {
        console.log(`❌ Stream not found: ${streamId}`);
        socket.emit('error', { message: 'Stream not found' });
        return;
      }

      // Store viewer information
      userSockets.set(socket.id, {
        userId,
        userName,
        streamId,
        role: 'viewer'
      });

      // Add to stream viewers
      stream.viewers.add(socket.id);
      
      // Join stream room
      socket.join(streamId);

      // Send chat history to viewer
      const messages = streamMessages.get(streamId) || [];
      socket.emit('chat-history', messages);

      // Confirm successful join
      socket.emit('viewer-joined-stream', {
        hostId: stream.hostId,
        hostName: stream.hostName,
        streamTitle: stream.title,
        streamDescription: stream.description
      });

      // Notify host about new viewer
      socket.to(streamId).emit('viewer-connected', {
        viewerId: socket.id,
        viewerName: userName,
        totalViewers: stream.viewers.size
      });

      // Update viewer count for everyone in the stream
      io.to(streamId).emit('viewer-count', stream.viewers.size);

      console.log(`✅ Viewer ${userName} joined. Total viewers: ${stream.viewers.size}`);

    } catch (error) {
      console.error('❌ Error joining stream:', error);
      socket.emit('error', { message: 'Failed to join stream' });
    }
  });

  // ============= WEBRTC SIGNALING =============
  socket.on('webrtc-offer', (data) => {
    const { targetId, offer } = data;
    console.log(`\n📡 Forwarding WebRTC offer from ${socket.id} to ${targetId}`);
    io.to(targetId).emit('webrtc-offer', {
      from: socket.id,
      offer
    });
  });

  socket.on('webrtc-answer', (data) => {
    const { targetId, answer } = data;
    console.log(`📡 Forwarding WebRTC answer from ${socket.id} to ${targetId}`);
    io.to(targetId).emit('webrtc-answer', {
      from: socket.id,
      answer
    });
  });

  socket.on('webrtc-ice-candidate', (data) => {
    const { targetId, candidate } = data;
    console.log(`📡 Forwarding ICE candidate from ${socket.id} to ${targetId}`);
    io.to(targetId).emit('webrtc-ice-candidate', {
      from: socket.id,
      candidate
    });
  });

  // ============= CHAT MESSAGES =============
  socket.on('chat-send-message', (data) => {
    try {
      const { streamId, message } = data;
      const userInfo = userSockets.get(socket.id);
      
      if (!userInfo || !streamId) {
        console.log('❌ Cannot send message: User or stream not found');
        return;
      }

      // Create message object
      const messageData = {
        id: Date.now() + Math.random(),
        user: userInfo.userName,
        text: message,
        timestamp: new Date(),
        userId: userInfo.userId,
        isHost: userInfo.role === 'host'
      };

      // Store message in history
      const messages = streamMessages.get(streamId) || [];
      messages.push(messageData);
      if (messages.length > 200) messages.shift(); // Keep last 200 messages
      streamMessages.set(streamId, messages);

      // Broadcast to all in stream
      io.to(streamId).emit('chat-new-message', messageData);
      
      console.log(`💬 New message in ${streamId} from ${userInfo.userName}`);

    } catch (error) {
      console.error('❌ Error sending message:', error);
    }
  });

  // ============= STREAM INTERACTIONS =============
  socket.on('stream-like', (data) => {
    const { streamId } = data;
    const stream = activeStreams.get(streamId);
    if (stream) {
      stream.likes++;
      io.to(streamId).emit('stream-likes-update', stream.likes);
    }
  });

  socket.on('stream-share', (data) => {
    const { streamId } = data;
    const stream = activeStreams.get(streamId);
    if (stream) {
      stream.shares++;
      io.to(streamId).emit('stream-shares-update', stream.shares);
    }
  });

  // ============= HOST ENDS STREAM =============
  socket.on('host-end-stream', (data) => {
    try {
      const { streamId } = data;
      const userInfo = userSockets.get(socket.id);
      
      if (!userInfo || userInfo.role !== 'host') {
        console.log('❌ Only host can end stream');
        return;
      }

      console.log(`\n🛑 Host ending stream: ${streamId}`);

      // Notify all viewers
      io.to(streamId).emit('host-ended-stream');
      
      // Clean up data
      activeStreams.delete(streamId);
      streamMessages.delete(streamId);

      console.log(`✅ Stream ${streamId} ended`);

    } catch (error) {
      console.error('❌ Error ending stream:', error);
    }
  });

  // ============= STREAM INFO REQUEST =============
  socket.on('get-stream-info', (streamId) => {
    const stream = activeStreams.get(streamId);
    if (stream) {
      socket.emit('stream-info-response', {
        exists: true,
        isLive: true,
        hostName: stream.hostName,
        title: stream.title,
        description: stream.description,
        viewerCount: stream.viewers.size,
        likes: stream.likes,
        shares: stream.shares,
        startedAt: stream.startedAt
      });
    } else {
      socket.emit('stream-info-response', {
        exists: false,
        isLive: false
      });
    }
  });

  // ============= DISCONNECT HANDLER =============
  socket.on('disconnect', () => {
    console.log('\n🔌 Client disconnected:', socket.id);
    console.log('Remaining clients:', io.engine.clientsCount - 1);
    
    const userInfo = userSockets.get(socket.id);
    
    if (userInfo) {
      const { streamId, role, userName } = userInfo;
      
      if (role === 'host') {
        console.log(`🛑 Host ${userName} disconnected, ending stream: ${streamId}`);
        io.to(streamId).emit('host-ended-stream');
        activeStreams.delete(streamId);
        streamMessages.delete(streamId);
        
      } else if (role === 'viewer') {
        const stream = activeStreams.get(streamId);
        if (stream) {
          stream.viewers.delete(socket.id);
          io.to(streamId).emit('viewer-count', stream.viewers.size);
          
          socket.to(streamId).emit('viewer-disconnected', {
            viewerId: socket.id,
            viewerName: userName,
            totalViewers: stream.viewers.size
          });
          
          console.log(`👋 Viewer ${userName} left. Total viewers: ${stream.viewers.size}`);
        }
      }
      
      userSockets.delete(socket.id);
    }
  });
});

// ============= START SERVER =============
const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n');
  console.log('🚀 ==================================');
  console.log(`🚀 Server is running!`);
  console.log(`🚀 Port: ${PORT}`);
  console.log(`🚀 WebSocket: ws://localhost:${PORT}`);
  console.log(`🚀 HTTP: http://localhost:${PORT}`);
  console.log(`🚀 Health check: http://localhost:${PORT}/health`);
  console.log('🚀 ==================================');
  console.log('\n📡 Waiting for connections...\n');
});