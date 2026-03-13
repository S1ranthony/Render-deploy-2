import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import styles from './LiveStream.module.css';

const LiveStream = () => {
  const [isLive, setIsLive] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [streamId, setStreamId] = useState(null);
  const [userName, setUserName] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [error, setError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [cameraFacing, setCameraFacing] = useState('user');
  const [showChat, setShowChat] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamTitle, setStreamTitle] = useState('Live Worship Service');
  const [streamDescription, setStreamDescription] = useState('Join us for an amazing time of worship and fellowship');
  const [showSettings, setShowSettings] = useState(false);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState('');
  const [serverConnected, setServerConnected] = useState(false);
  const [useFirebase, setUseFirebase] = useState(false); // Flag to control Firebase usage

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const socketRef = useRef(null);
  const peerConnections = useRef(new Map()); // Map for multiple peer connections
  const localStreamRef = useRef(null);
  const messagesEndRef = useRef(null);
  const videoContainerRef = useRef(null);

  // Disable Firebase for this page
  useEffect(() => {
    setUseFirebase(false);
    
    if (window.firebaseApp) {
      window.firebaseApp.__isLiveStreamPage = true;
    }

    return () => {
      if (window.firebaseApp) {
        window.firebaseApp.__isLiveStreamPage = false;
      }
    };
  }, []);

  // Get username, enumerate cameras, connect to server
  useEffect(() => {
    const savedName = localStorage.getItem('streamUserName');
    
    if (savedName) {
      setUserName(savedName);
    } else {
      const name = prompt('Enter your display name:') || `Guest-${Math.floor(Math.random() * 1000)}`;
      setUserName(name);
      localStorage.setItem('streamUserName', name);
    }

    enumerateCameras();
    connectToServer();

    return () => {
      cleanup();
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const enumerateCameras = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter(device => device.kind === 'videoinput');
      setAvailableCameras(cameras);
      if (cameras.length > 0 && !selectedCamera) {
        setSelectedCamera(cameras[0].deviceId);
      }
    } catch (err) {
      console.error('Error enumerating cameras:', err);
    }
  };

  const connectToServer = () => {
    setConnecting(true);
    
    const SOCKET_URL = `http://${window.location.hostname}:5000`;
    
    console.log(`Connecting to server at ${SOCKET_URL}...`);

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Connected to server');
      setServerConnected(true);
      setConnecting(false);
      setError('');
    });

    socket.on('connect_error', (err) => {
      console.log('❌ Connection error:', err.message);
      setError(`Cannot connect to server. Make sure the server is running on port 5000. Error: ${err.message}`);
      setServerConnected(false);
      setConnecting(false);
    });

    // Stream events
    socket.on('stream-created', ({ streamId }) => {
      console.log('→ Host: Stream created', streamId);
      setStreamId(streamId);
      setIsLive(true);
      setIsHost(true);
      window.history.pushState({}, '', `/live/${streamId}`);
    });

    socket.on('joined-stream', ({ hostId, hostName, streamId }) => {
      console.log('→ Viewer: Received joined-stream', { hostId, hostName, streamId });
      setIsLive(true);
      setIsHost(false);
      setStreamId(streamId);
    });

    socket.on('viewer-count', (count) => {
      setViewerCount(count);
    });

    socket.on('new-viewer', ({ viewerId, viewerName }) => {
      if (!isHost) return;
      console.log('→ Host: New viewer joined!', { viewerId, viewerName });
      createPeerConnection(true, viewerId);
    });

    // WebRTC signaling - FIXED HANDLERS
    socket.on('offer', async ({ from, offer }) => {
      console.log('← Received OFFER from', from);
      if (!isHost) {  // Viewers handle offers
        await handleOffer(from, offer);
      }
    });

    socket.on('answer', async ({ from, answer }) => {
      console.log('← Received ANSWER from', from);
      if (isHost) {  // Host handles answers
        await handleAnswer(from, answer);
      }
    });

    socket.on('ice-candidate', async ({ from, candidate }) => {
      console.log('← Received ICE CANDIDATE from', from);
      await handleIceCandidate(from, candidate);
    });

    // Chat
    socket.on('chat-message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Stream ended
    socket.on('stream-ended', () => {
      alert('Stream has ended');
      cleanup();
      setIsLive(false);
      setIsHost(false);
      setStreamId(null);
    });

    socket.on('error', ({ message }) => {
      setError(message);
    });

    socket.on('disconnect', () => {
      setServerConnected(false);
      setError('Disconnected from server. Attempting to reconnect...');
    });
  };

  const createPeerConnection = useCallback((isInitiator, remoteId) => {
    console.log(`Creating peer connection for ${remoteId}, initiator: ${isInitiator}`);
    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' }
      ]
    };

    const pc = new RTCPeerConnection(configuration);
    peerConnections.current.set(remoteId, pc);

    pc.ontrack = (event) => {
      if (!isHost && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
      // For host, if wanting to display viewer videos, need multiple remotes, but skipping for now
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current && socketRef.current.connected) {
        console.log('Sending ICE candidate to', remoteId);
        socketRef.current.emit('ice-candidate', {
          to: remoteId,
          candidate: event.candidate
        });
      }
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current);
      });
    } else if (!isInitiator) {
      // For viewers without stream, add transceiver for receive-only
      pc.addTransceiver('video', { direction: 'recvonly' });
      pc.addTransceiver('audio', { direction: 'recvonly' });
    }

    if (isInitiator) {
      (async () => {
        try {
          console.log('Creating offer for', remoteId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          
          socketRef.current.emit('offer', {
            to: remoteId,
            offer: offer
          });
        } catch (err) {
          console.error('Error creating offer:', err);
        }
      })();
    }

    return pc;
  }, [isHost]);

  const handleOffer = async (from, offer) => {
    try {
      console.log('Handling offer from', from);
      let pc = peerConnections.current.get(from);
      if (!pc) {
        pc = createPeerConnection(false, from);
      }
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      
      console.log('Sending answer to', from);
      socketRef.current.emit('answer', {
        to: from,
        answer: answer
      });
    } catch (err) {
      console.error('Error handling offer:', err);
    }
  };

  const handleAnswer = async (from, answer) => {
    try {
      const pc = peerConnections.current.get(from);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    } catch (err) {
      console.error('Error handling answer:', err);
    }
  };

  const handleIceCandidate = async (from, candidate) => {
    try {
      const pc = peerConnections.current.get(from);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
    } catch (err) {
      console.error('Error adding ICE candidate:', err);
    }
  };

  const startCamera = async (deviceId = selectedCamera) => {
    try {
      const constraints = {
        video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: cameraFacing },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      // If already have PCs, add tracks to existing
      if (isLive) {
        peerConnections.current.forEach(pc => {
          stream.getTracks().forEach(track => {
            pc.addTrack(track, stream);
          });
        });
      }

      setError('');
      return stream;
    } catch (err) {
      console.error('Camera error:', err);
      let message = 'Failed to access camera/microphone';
      if (err.name === 'NotAllowedError') {
        message = 'Please allow camera and microphone access';
      } else if (err.name === 'NotFoundError') {
        message = 'No camera or microphone found';
      } else if (err.name === 'NotReadableError') {
        message = 'Camera is already in use by another application';
      }
      setError(message);
      throw err;
    }
  };

  const startAsHost = async () => {
    if (!serverConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }
    
    setConnecting(true);
    setError('');
    
    try {
      await startCamera();
      socketRef.current.emit('host-start-stream', { userName });
      setConnecting(false);
    } catch (err) {
      setConnecting(false);
    }
  };

  const joinStream = async (targetStreamId) => {
    if (!serverConnected) {
      setError('Not connected to server. Please wait...');
      return;
    }
    
    setConnecting(true);
    setError('');
    
    const streamIdToJoin = targetStreamId || window.location.pathname.split('/').pop();
    
    if (!streamIdToJoin || streamIdToJoin === 'live') {
      setError('Invalid stream ID');
      setConnecting(false);
      return;
    }

    try {
      // Optional camera for viewers
      try {
        await startCamera();
      } catch (err) {
        console.log('Viewer continuing without camera');
      }

      socketRef.current.emit('viewer-join-stream', {
        streamId: streamIdToJoin,
        userName
      });
      setConnecting(false);
    } catch (err) {
      setConnecting(false);
    }
  };

  const switchCamera = async (deviceId) => {
    if (!deviceId && availableCameras.length > 1) {
      const currentIndex = availableCameras.findIndex(cam => cam.deviceId === selectedCamera);
      const nextIndex = (currentIndex + 1) % availableCameras.length;
      deviceId = availableCameras[nextIndex].deviceId;
    }

    setSelectedCamera(deviceId);
    localStorage.setItem('preferredCamera', deviceId);

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: deviceId } },
          audio: true // Keep audio constraints
        });
        
        localStreamRef.current = newStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = newStream;
        }
        
        // Replace tracks in all PCs
        peerConnections.current.forEach(pc => {
          const senders = pc.getSenders();
          newStream.getTracks().forEach(track => {
            const sender = senders.find(s => s.track?.kind === track.kind);
            if (sender) {
              sender.replaceTrack(track);
            } else if (track) {
              pc.addTrack(track, newStream);
            }
          });
        });
      } catch (err) {
        console.error('Error switching camera:', err);
        setError('Error switching camera');
      }
    }
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const sendMessage = () => {
    if (!chatInput.trim() || !isLive || !socketRef.current?.connected) return;
    
    const message = {
      id: Date.now(),
      user: userName,
      text: chatInput,
      isHost,
      timestamp: Date.now()
    };
    
    socketRef.current.emit('chat-message', {
      streamId,
      message
    });
    
    setMessages(prev => [...prev, message]);
    setChatInput('');
  };

  const copyStreamLink = () => {
    const url = `${window.location.origin}/live/${streamId}`;
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  const endStream = () => {
    if (window.confirm('Are you sure you want to end the stream?')) {
      if (socketRef.current && streamId) {
        socketRef.current.emit('end-stream', { streamId });
      }
      cleanup();
      setIsLive(false);
      setIsHost(false);
      setStreamId(null);
    }
  };

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    peerConnections.current.forEach(pc => pc.close());
    peerConnections.current = new Map();
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoContainerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-join if stream ID in URL
  useEffect(() => {
    const path = window.location.pathname;
    const segments = path.split('/');
    const lastSegment = segments[segments.length - 1];
    
    if (lastSegment && lastSegment.startsWith('stream-') && socketRef.current && serverConnected) {
      joinStream(lastSegment);
    }
  }, [serverConnected]);

  // Show server connection status
  if (!serverConnected && !connecting && error) {
    return (
      <div className={styles.liveStream}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          padding: '20px',
          textAlign: 'center',
          background: '#0f172a',
          color: 'white'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔌</div>
          <h2 style={{ marginBottom: '10px' }}>Connection Error</h2>
          <p style={{ color: '#ef4444', marginBottom: '20px' }}>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              padding: '12px 24px',
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Retry Connection
          </button>
          <p style={{ color: '#94a3b8', marginTop: '20px', fontSize: '14px' }}>
            Make sure the server is running on port 5000
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.liveStream} ${isFullscreen ? styles.fullscreen : ''}`}>
      {/* Top Navigation Bar */}
      <nav className={styles.topNav}>
        <div className={styles.navLeft}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>📹</span>
            <span className={styles.logoText}>LiveStream</span>
          </div>
          
          <div className={styles.streamStatus}>
            {isLive ? (
              <span className={styles.liveBadge}>
                <span className={styles.pulse}></span>
                LIVE
              </span>
            ) : (
              <span className={styles.offlineBadge}>OFFLINE</span>
            )}
            
            {isLive && (
              <span className={styles.viewerCount}>
                <span className={styles.viewerIcon}>👥</span>
                {viewerCount} watching
              </span>
            )}
          </div>
        </div>

        <div className={styles.navRight}>
          <div className={styles.userMenu}>
            <span className={styles.userAvatar}>
              {userName.charAt(0).toUpperCase()}
            </span>
            <span className={styles.userName}>{userName}</span>
            {isHost && <span className={styles.hostBadge}>HOST</span>}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className={styles.mainContainer}>
        {/* Left Side - Video Section */}
        <div className={styles.videoSection}>
          <div className={styles.videoContainer} ref={videoContainerRef}>
            {/* Remote Video */}
            <video
              ref={remoteVideoRef}
              className={styles.remoteVideo}
              autoPlay
              playsInline
              poster="https://images.unsplash.com/photo-1438032005730-7792e3bf954b?auto=format&fit=crop&w=1920&q=80"
            />
            
            {/* Local Video Preview */}
            {isHost && localStreamRef.current && (
              <div className={styles.localVideoWrapper}>
                <video
                  ref={localVideoRef}
                  className={styles.localVideo}
                  autoPlay
                  playsInline
                  muted
                />
                <div className={styles.localVideoLabel}>
                  <span>🎥 You (Host)</span>
                </div>
              </div>
            )}

            {/* Overlay when not live */}
            {!isLive && !connecting && (
              <div className={styles.offlineOverlay}>
                <div className={styles.overlayContent}>
                  <div className={styles.overlayIcon}>🎬</div>
                  <h2>Ready to go live?</h2>
                  <p>Start streaming to connect with your audience</p>
                  
                  <div className={styles.streamSetup}>
                    <input
                      type="text"
                      placeholder="Stream title"
                      value={streamTitle}
                      onChange={(e) => setStreamTitle(e.target.value)}
                      className={styles.streamTitleInput}
                    />
                    <textarea
                      placeholder="Stream description (optional)"
                      value={streamDescription}
                      onChange={(e) => setStreamDescription(e.target.value)}
                      className={styles.streamDescInput}
                      rows="2"
                    />
                  </div>

                  <div className={styles.actionButtons}>
                    <button onClick={startAsHost} className={styles.primaryBtn}>
                      <span>🎥</span>
                      Go Live
                    </button>
                    {streamId && (
                      <button onClick={() => joinStream()} className={styles.secondaryBtn}>
                        <span>👥</span>
                        Join as Viewer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Connecting overlay */}
            {connecting && (
              <div className={styles.connectingOverlay}>
                <div className={styles.spinner}></div>
                <p>Connecting to stream...</p>
                <span className={styles.connectingSub}>Please wait</span>
              </div>
            )}

            {/* Video Info Overlay */}
            {isLive && (
              <div className={styles.videoInfoOverlay}>
                <div className={styles.streamTitleBar}>
                  <span className={styles.streamTitle}>{streamTitle}</span>
                </div>
              </div>
            )}

            {/* Video Controls */}
            {isLive && (
              <div className={styles.videoControls}>
                <button 
                  onClick={toggleAudio} 
                  className={`${styles.controlBtn} ${!audioEnabled ? styles.off : ''}`}
                  title={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
                >
                  {audioEnabled ? '🎤' : '🔇'}
                </button>
                
                <button 
                  onClick={toggleVideo} 
                  className={`${styles.controlBtn} ${!videoEnabled ? styles.off : ''}`}
                  title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
                >
                  {videoEnabled ? '📹' : '🚫'}
                </button>
                
                {availableCameras.length > 1 && (
                  <button 
                    onClick={() => switchCamera()} 
                    className={styles.controlBtn}
                    title="Switch camera"
                  >
                    🔄
                  </button>
                )}
                
                <button 
                  onClick={toggleFullscreen} 
                  className={styles.controlBtn}
                  title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? '⤓' : '⤢'}
                </button>
                
                <button 
                  onClick={() => setShowSettings(!showSettings)} 
                  className={styles.controlBtn}
                  title="Settings"
                >
                  ⚙️
                </button>
                
                {isHost && (
                  <button 
                    onClick={endStream} 
                    className={`${styles.controlBtn} ${styles.endBtn}`}
                    title="End stream"
                  >
                    ⏹️
                  </button>
                )}
              </div>
            )}

            {/* Settings Panel */}
            {showSettings && isLive && (
              <div className={styles.settingsPanel}>
                <h4>Settings</h4>
                <div className={styles.settingItem}>
                  <label>Camera</label>
                  <select 
                    value={selectedCamera} 
                    onChange={(e) => switchCamera(e.target.value)}
                  >
                    {availableCameras.map(camera => (
                      <option key={camera.deviceId} value={camera.deviceId}>
                        {camera.label || `Camera ${camera.deviceId.slice(0, 5)}...`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className={styles.errorToast}>
                <span className={styles.errorIcon}>⚠️</span>
                <span>{error}</span>
                <button onClick={() => setError('')} className={styles.closeError}>✕</button>
              </div>
            )}
          </div>

          {/* Stream Info Bar */}
          {isLive && (
            <div className={styles.streamInfoBar}>
              <div className={styles.streamDetails}>
                <h3>{streamTitle}</h3>
                <p>{streamDescription}</p>
              </div>
              
              <div className={styles.streamActions}>
                <button className={styles.actionBtn} onClick={copyStreamLink}>
                  <span>📋</span>
                  Copy Link
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side - Chat Section */}
        <div className={`${styles.chatSection} ${showChat ? styles.visible : ''}`}>
          <div className={styles.chatHeader}>
            <div className={styles.chatHeaderLeft}>
              <span className={styles.chatIcon}>💬</span>
              <h3>Live Chat</h3>
              <span className={styles.chatCount}>{messages.length}</span>
            </div>
            <button 
              className={styles.closeChat}
              onClick={() => setShowChat(false)}
              title="Close chat"
            >
              ✕
            </button>
          </div>

          <div className={styles.chatMessages}>
            {messages.length === 0 ? (
              <div className={styles.emptyChat}>
                <div className={styles.emptyIcon}>💭</div>
                <p>No messages yet</p>
                <span>Be the first to say something!</span>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div 
                  key={msg.id || index} 
                  className={`${styles.chatMessage} ${msg.isHost ? styles.hostMessage : ''}`}
                >
                  <div className={styles.messageAvatar}>
                    {msg.user.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.messageContent}>
                    <div className={styles.messageHeader}>
                      <span className={styles.messageUser}>{msg.user}</span>
                      {msg.isHost && <span className={styles.messageBadge}>HOST</span>}
                      <span className={styles.messageTime}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                    <p className={styles.messageText}>{msg.text}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.chatInputContainer}>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={isLive ? "Type a message..." : "Waiting for stream..."}
                disabled={!isLive}
                className={styles.chatInputField}
              />
              
              <button 
                onClick={sendMessage} 
                disabled={!isLive || !chatInput.trim()}
                className={styles.sendBtn}
              >
                📤
              </button>
            </div>
          </div>
        </div>

        {/* Chat Toggle Button (for mobile) */}
        {!showChat && (
          <button 
            className={styles.chatToggle}
            onClick={() => setShowChat(true)}
          >
            <span>💬</span>
            {messages.length > 0 && (
              <span className={styles.chatToggleBadge}>{messages.length}</span>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default LiveStream;