// const express = require('express');
// const http = require('http');
// const socketIo = require('socket.io');
// const cors = require('cors');
// const path = require('path');

// const app = express();
// const server = http.createServer(app);
// const io = socketIo(server, {
//   cors: {
//     origin: "*",
//     methods: ["GET", "POST"],
//     credentials: true
//   }
// });

// app.use(cors());
// app.use(express.json());
// app.use(express.static('public'));

// // Store active streams and their participants
// const activeStreams = new Map(); // streamId -> { host: socketId, viewers: Set(), hostName: string }
// const userSockets = new Map(); // socketId -> { userId, userName, streamId, role }

// // Real stream data
// const liveStreams = {
//   current: {
//     isLive: false,
//     title: "Sunday Worship Service",
//     description: "Experience God's presence in our powerful Sunday worship service",
//     startTime: null,
//     viewers: 0,
//     likes: 2150,
//     shares: 347,
//     duration: "00:00"
//   },
//   upcoming: [
//     {
//       id: 1,
//       title: "Midweek Bible Study",
//       date: new Date(Date.now() + 2 * 86400000).toISOString(),
//       description: "Deep dive into the Book of Romans with Q&A session",
//       speaker: "Pastor Sarah Johnson"
//     },
//     {
//       id: 2,
//       title: "Youth Worship Night",
//       date: new Date(Date.now() + 4 * 86400000).toISOString(),
//       description: "Powerful worship and message for the youth",
//       speaker: "Youth Pastor David"
//     },
//     {
//       id: 3,
//       title: "Sunday Worship Service",
//       date: new Date(Date.now() + 7 * 86400000).toISOString(),
//       description: "Weekly Sunday service with communion",
//       speaker: "Pastor Michael Williams"
//     }
//   ]
// };

// let chatMessages = [
//   {
//     id: 1,
//     user: "Grace L.",
//     text: "Beautiful worship! God is good! 🙌",
//     timestamp: new Date(Date.now() - 300000),
//     isModerator: false
//   },
//   {
//     id: 2,
//     user: "Church Moderator",
//     text: "Welcome everyone! Feel free to share prayer requests in the chat 💙",
//     timestamp: new Date(Date.now() - 240000),
//     isModerator: true
//   },
//   {
//     id: 3,
//     user: "Robert T.",
//     text: "Praying for my family's health. Thank you for this service!",
//     timestamp: new Date(Date.now() - 180000),
//     isModerator: false
//   },
//   {
//     id: 4,
//     user: "Sarah M.",
//     text: "This message is exactly what I needed today. Thank you Pastor!",
//     timestamp: new Date(Date.now() - 120000),
//     isModerator: false
//   }
// ];

// io.on('connection', (socket) => {
//   console.log('User connected:', socket.id);
  
//   // Send initial data
//   socket.emit('streamState', liveStreams.current);
//   socket.emit('chatHistory', chatMessages);
//   socket.emit('upcomingStreams', liveStreams.upcoming);

//   // ============= STREAM MANAGEMENT =============
//   socket.on('startStream', (data) => {
//     console.log('Host starting stream:', data);
    
//     const streamId = `stream-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
//     // Store stream info
//     activeStreams.set(streamId, {
//       hostId: socket.id,
//       hostName: data.userName || 'Host',
//       viewers: new Set(),
//       startedAt: new Date(),
//       title: data.title || liveStreams.current.title,
//       description: data.description || liveStreams.current.description
//     });
    
//     // Store user info
//     userSockets.set(socket.id, {
//       userId: data.userId,
//       userName: data.userName,
//       streamId,
//       role: 'host'
//     });
    
//     // Join socket room
//     socket.join(streamId);
    
//     // Update live stream data
//     liveStreams.current = {
//       ...liveStreams.current,
//       isLive: true,
//       startTime: new Date(),
//       title: data.title || liveStreams.current.title,
//       description: data.description || liveStreams.current.description
//     };
    
//     // Emit success
//     socket.emit('stream-created', { streamId });
    
//     // Notify all clients that stream started
//     socket.broadcast.emit('streamStarted', liveStreams.current);
    
//     console.log(`Stream created: ${streamId} by ${data.userName}`);
//   });

//   socket.on('join-stream', (data) => {
//     console.log('Viewer joining stream:', data);
    
//     const { streamId, userName, userId } = data;
//     const stream = activeStreams.get(streamId);
    
//     if (!stream) {
//       socket.emit('error', { message: 'Stream not found' });
//       return;
//     }
    
//     // Store user info
//     userSockets.set(socket.id, {
//       userId,
//       userName,
//       streamId,
//       role: 'viewer'
//     });
    
//     // Add to stream viewers
//     stream.viewers.add(socket.id);
    
//     // Join socket room
//     socket.join(streamId);
    
//     // Update viewer count
//     const viewerCount = stream.viewers.size;
//     liveStreams.current.viewers = viewerCount;
    
//     // Notify viewer about host
//     socket.emit('joined-stream', {
//       hostId: stream.hostId,
//       hostName: stream.hostName
//     });
    
//     // Notify host about new viewer
//     socket.to(streamId).emit('viewer-joined', {
//       viewerId: socket.id,
//       viewerName: userName
//     });
    
//     // Update viewer count for all
//     io.to(streamId).emit('viewer-count', viewerCount);
//     io.emit('viewerUpdate', viewerCount);
    
//     console.log(`Viewer ${userName} joined stream ${streamId}`);
//   });

//   // ============= WEBRTC SIGNALING =============
//   socket.on('offer', (data) => {
//     const { to, offer } = data;
//     console.log(`Forwarding offer from ${socket.id} to ${to}`);
//     io.to(to).emit('offer', {
//       from: socket.id,
//       offer
//     });
//   });

//   socket.on('answer', (data) => {
//     const { to, answer } = data;
//     console.log(`Forwarding answer from ${socket.id} to ${to}`);
//     io.to(to).emit('answer', {
//       from: socket.id,
//       answer
//     });
//   });

//   socket.on('ice-candidate', (data) => {
//     const { to, candidate } = data;
//     console.log(`Forwarding ICE candidate from ${socket.id} to ${to}`);
//     io.to(to).emit('ice-candidate', {
//       from: socket.id,
//       candidate
//     });
//   });

//   // ============= CHAT =============
//   socket.on('sendMessage', (data) => {
//     const userInfo = userSockets.get(socket.id);
//     if (!userInfo) return;
    
//     const message = {
//       id: Date.now(),
//       user: data.user,
//       text: data.text,
//       timestamp: new Date(),
//       userId: data.userId,
//       isModerator: data.isModerator || false
//     };
    
//     chatMessages.push(message);
//     if (chatMessages.length > 200) {
//       chatMessages = chatMessages.slice(-200);
//     }
    
//     // Broadcast to stream room
//     if (userInfo.streamId) {
//       io.to(userInfo.streamId).emit('newMessage', message);
//     }
//   });

//   // ============= INTERACTIONS =============
//   socket.on('likeStream', () => {
//     liveStreams.current.likes++;
//     io.emit('streamUpdate', liveStreams.current);
//   });

//   socket.on('shareStream', () => {
//     liveStreams.current.shares++;
//     io.emit('streamUpdate', liveStreams.current);
//   });

//   // ============= STREAM CONTROL =============
//   socket.on('stopStream', (data) => {
//     const userInfo = userSockets.get(socket.id);
//     if (!userInfo || userInfo.role !== 'host') return;
    
//     const stream = activeStreams.get(userInfo.streamId);
//     if (stream) {
//       // Notify all viewers
//       io.to(userInfo.streamId).emit('stream-ended');
      
//       // Clean up
//       activeStreams.delete(userInfo.streamId);
      
//       // Update live stream data
//       liveStreams.current.isLive = false;
//       liveStreams.current.viewers = 0;
      
//       // Notify all clients
//       io.emit('streamStopped');
//     }
//   });

//   // ============= DISCONNECT =============
//   socket.on('disconnect', () => {
//     console.log('User disconnected:', socket.id);
    
//     const userInfo = userSockets.get(socket.id);
//     if (userInfo) {
//       const { streamId, role } = userInfo;
      
//       if (role === 'host') {
//         // Host disconnected - end stream
//         const stream = activeStreams.get(streamId);
//         if (stream) {
//           io.to(streamId).emit('stream-ended');
//           activeStreams.delete(streamId);
          
//           liveStreams.current.isLive = false;
//           liveStreams.current.viewers = 0;
//           io.emit('streamStopped');
//         }
//       } else if (role === 'viewer') {
//         // Viewer disconnected
//         const stream = activeStreams.get(streamId);
//         if (stream) {
//           stream.viewers.delete(socket.id);
//           const viewerCount = stream.viewers.size;
//           liveStreams.current.viewers = viewerCount;
          
//           io.to(streamId).emit('viewer-count', viewerCount);
//           io.emit('viewerUpdate', viewerCount);
//         }
//       }
      
//       userSockets.delete(socket.id);
//     }
//   });
// });

// // Simulate viewer count changes (for demo)
// setInterval(() => {
//   if (liveStreams.current.isLive) {
//     const change = Math.floor(Math.random() * 5) - 2;
//     liveStreams.current.viewers = Math.max(1, liveStreams.current.viewers + change);
//     io.emit('viewerUpdate', liveStreams.current.viewers);
//   }
// }, 10000);

// const PORT = process.env.PORT || 5000;
// server.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
//   console.log(`📡 WebSocket server ready`);
// });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files if needed
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:3000"],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Store active streams
const activeStreams = new Map(); // streamId -> { hostId, hostName, viewers, title, description }

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    time: new Date().toISOString(),
    activeStreams: activeStreams.size
  });
});

// Get list of active streams
app.get('/streams', (req, res) => {
  const streams = [];
  for (const [streamId, stream] of activeStreams.entries()) {
    streams.push({
      streamId,
      hostName: stream.hostName,
      title: stream.title,
      description: stream.description,
      viewerCount: stream.viewers.size,
      startedAt: stream.startedAt
    });
  }
  res.json({ streams });
});

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id, 'Time:', new Date().toLocaleTimeString());

  // Send connection confirmation
  socket.emit('connected', { message: 'Connected to signaling server', socketId: socket.id });

  // Host starts a stream
  socket.on('host-start-stream', (data) => {
    try {
      const { userName, userId, title, description } = data;
      
      if (!userName || !userId) {
        socket.emit('error', { message: 'Missing required user information' });
        return;
      }

      const streamId = `stream-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Store stream info
      activeStreams.set(streamId, {
        hostId: socket.id,
        hostName: userName,
        hostUserId: userId,
        title: title || 'Live Worship Service',
        description: description || 'Join us for live worship and prayer',
        viewers: new Set(),
        startedAt: new Date(),
        lastActivity: new Date()
      });

      // Join socket to stream room
      socket.join(streamId);
      socket.data.streamId = streamId;
      socket.data.isHost = true;
      
      // Send stream ID back to host
      socket.emit('host-stream-created', { 
        streamId,
        message: 'Stream created successfully'
      });
      
      console.log(`📺 Stream created: ${streamId} by ${userName}`);
      
      // Broadcast updated stream list
      io.emit('streams-updated', getStreamsList());
      
    } catch (error) {
      console.error('Error creating stream:', error);
      socket.emit('error', { message: 'Failed to create stream' });
    }
  });

  // Viewer joins a stream
  socket.on('viewer-join-stream', (data) => {
    try {
      const { streamId, userName, userId } = data;
      
      if (!streamId || !userName || !userId) {
        socket.emit('error', { message: 'Missing required information' });
        return;
      }

      const stream = activeStreams.get(streamId);
      
      if (!stream) {
        socket.emit('error', { message: 'Stream not found' });
        return;
      }

      // Add viewer to stream
      stream.viewers.add(socket.id);
      stream.lastActivity = new Date();
      
      socket.join(streamId);
      socket.data.streamId = streamId;
      socket.data.isViewer = true;

      // Send viewer count update to everyone in the room
      io.to(streamId).emit('viewer-count', stream.viewers.size);

      // Tell viewer who the host is
      socket.emit('viewer-joined-stream', {
        hostId: stream.hostId,
        hostName: stream.hostName,
        streamId
      });

      // Notify host that a viewer joined
      io.to(stream.hostId).emit('viewer-joined', {
        viewerId: socket.id,
        viewerName: userName
      });

      console.log(`👤 Viewer ${userName} joined stream ${streamId} (Total: ${stream.viewers.size})`);
      
    } catch (error) {
      console.error('Error joining stream:', error);
      socket.emit('error', { message: 'Failed to join stream' });
    }
  });

  // WebRTC Signaling
  socket.on('webrtc-offer', (data) => {
    try {
      const { targetId, offer } = data;
      if (!targetId || !offer) {
        socket.emit('error', { message: 'Invalid offer data' });
        return;
      }
      
      console.log(`📡 Relay offer from ${socket.id} to ${targetId}`);
      io.to(targetId).emit('webrtc-offer', {
        from: socket.id,
        offer
      });
    } catch (error) {
      console.error('Error relaying offer:', error);
    }
  });

  socket.on('webrtc-answer', (data) => {
    try {
      const { targetId, answer } = data;
      if (!targetId || !answer) {
        socket.emit('error', { message: 'Invalid answer data' });
        return;
      }
      
      console.log(`📡 Relay answer from ${socket.id} to ${targetId}`);
      io.to(targetId).emit('webrtc-answer', {
        from: socket.id,
        answer
      });
    } catch (error) {
      console.error('Error relaying answer:', error);
    }
  });

  socket.on('webrtc-ice-candidate', (data) => {
    try {
      const { targetId, candidate } = data;
      if (!targetId || !candidate) {
        return; // ICE candidates can be null, so don't error
      }
      
      io.to(targetId).emit('webrtc-ice-candidate', {
        from: socket.id,
        candidate
      });
    } catch (error) {
      console.error('Error relaying ICE candidate:', error);
    }
  });

  // Chat messages
  socket.on('chat-send-message', (data) => {
    try {
      const { streamId, message } = data;
      if (!streamId || !message) return;
      
      // Add server timestamp
      message.timestamp = Date.now();
      message.serverTime = new Date().toISOString();
      
      io.to(streamId).emit('chat-new-message', message);
      console.log(`💬 Chat message in ${streamId} from ${message.user}`);
    } catch (error) {
      console.error('Error sending chat message:', error);
    }
  });

  // Host ends stream
  socket.on('host-end-stream', (data) => {
    try {
      const { streamId } = data;
      const stream = activeStreams.get(streamId);
      
      if (stream && stream.hostId === socket.id) {
        // Notify all viewers
        io.to(streamId).emit('host-ended-stream', {
          message: 'The host has ended the stream'
        });
        
        // Clean up
        activeStreams.delete(streamId);
        
        // Leave the room for all sockets
        const room = io.sockets.adapter.rooms.get(streamId);
        if (room) {
          for (const socketId of room) {
            const clientSocket = io.sockets.sockets.get(socketId);
            if (clientSocket) {
              clientSocket.leave(streamId);
            }
          }
        }
        
        console.log(`🔴 Stream ended: ${streamId}`);
        
        // Broadcast updated stream list
        io.emit('streams-updated', getStreamsList());
      }
    } catch (error) {
      console.error('Error ending stream:', error);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id, 'Time:', new Date().toLocaleTimeString());
    
    // Check if this was a host
    for (const [streamId, stream] of activeStreams.entries()) {
      if (stream.hostId === socket.id) {
        // Host disconnected, end stream
        io.to(streamId).emit('host-ended-stream', {
          message: 'Host disconnected'
        });
        activeStreams.delete(streamId);
        console.log(`🔴 Stream ended due to host disconnect: ${streamId}`);
        break;
      }
      
      // Check if this was a viewer
      if (stream.viewers.has(socket.id)) {
        stream.viewers.delete(socket.id);
        stream.lastActivity = new Date();
        
        // Update viewer count for everyone in the stream
        io.to(streamId).emit('viewer-count', stream.viewers.size);
        console.log(`👋 Viewer left ${streamId}, remaining: ${stream.viewers.size}`);
      }
    }
    
    // Broadcast updated stream list
    io.emit('streams-updated', getStreamsList());
  });

  // Ping/pong for connection health
  socket.on('ping', () => {
    socket.emit('pong');
  });
});

// Helper function to get streams list
function getStreamsList() {
  const streams = [];
  for (const [streamId, stream] of activeStreams.entries()) {
    streams.push({
      streamId,
      hostName: stream.hostName,
      title: stream.title,
      description: stream.description,
      viewerCount: stream.viewers.size,
      startedAt: stream.startedAt
    });
  }
  return streams;
}

// Clean up stale streams (no activity for 5 minutes)
setInterval(() => {
  const now = new Date();
  for (const [streamId, stream] of activeStreams.entries()) {
    const inactive = (now - stream.lastActivity) / 1000; // seconds
    if (inactive > 300) { // 5 minutes
      io.to(streamId).emit('host-ended-stream', {
        message: 'Stream ended due to inactivity'
      });
      activeStreams.delete(streamId);
      console.log(`🔴 Stream ended due to inactivity: ${streamId}`);
    }
  }
}, 60000); // Check every minute

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log(`🚀 Signaling server running on port ${PORT}`);
  console.log(`📡 WebSocket URL: http://localhost:${PORT}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
  console.log(`📺 Active streams: http://localhost:${PORT}/streams`);
  console.log('='.repeat(50) + '\n');
});