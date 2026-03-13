// src/contexts/StreamContext.jsx
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { streamService } from '../services/streamService';
import { socketService } from '../services/socketService';

const StreamContext = createContext();

export const useStream = () => {
  const context = useContext(StreamContext);
  if (!context) {
    throw new Error('useStream must be used within a StreamProvider');
  }
  return context;
};

export const StreamProvider = ({ children }) => {
  const [isLive, setIsLive] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [streamData, setStreamData] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [streamStats, setStreamStats] = useState({
    likes: 0,
    shares: 0,
    prayers: 0,
    duration: 0
  });

  // Initialize with sample data
  useEffect(() => {
    // Sample upcoming events
    const sampleEvents = [
      {
        id: '1',
        title: 'Sunday Worship Service',
        date: new Date(Date.now() + 86400000).toISOString(),
        time: '10:00 AM',
        description: 'Join us for powerful worship and biblical teaching',
        speaker: 'Pastor James Wilson'
      },
      {
        id: '2',
        title: 'Midweek Bible Study',
        date: new Date(Date.now() + 3 * 86400000).toISOString(),
        time: '7:00 PM',
        description: 'Deep dive into the Word of God',
        speaker: 'Pastor Sarah Johnson'
      }
    ];
    setUpcomingEvents(sampleEvents);

    // Initialize socket service
    socketService.connect();

    return () => {
      socketService.disconnect();
    };
  }, []);

  // Listen for socket events
  useEffect(() => {
    const handleStreamState = (state) => {
      setIsLive(state.isLive);
      setStreamData(state.data);
      setViewers(state.viewers || 0);
    };

    const handleChatMessage = (message) => {
      setChatMessages(prev => {
        const newMessages = [message, ...prev.slice(0, 99)];
        return newMessages;
      });
    };

    const handleViewerCount = (count) => {
      setViewers(count);
    };

    const handleStreamStats = (stats) => {
      setStreamStats(prev => ({ ...prev, ...stats }));
    };

    const handleUpcomingEvents = (events) => {
      setUpcomingEvents(events);
    };

    socketService.on('streamState', handleStreamState);
    socketService.on('chatMessage', handleChatMessage);
    socketService.on('viewerCount', handleViewerCount);
    socketService.on('streamStats', handleStreamStats);
    socketService.on('upcomingEvents', handleUpcomingEvents);

    return () => {
      socketService.off('streamState', handleStreamState);
      socketService.off('chatMessage', handleChatMessage);
      socketService.off('viewerCount', handleViewerCount);
      socketService.off('streamStats', handleStreamStats);
      socketService.off('upcomingEvents', handleUpcomingEvents);
    };
  }, []);

  const startStream = useCallback(async (config) => {
    try {
      setConnectionStatus('connecting');
      const result = await streamService.startStream(config);
      setIsLive(true);
      setStreamData(result.stream);
      setConnectionStatus('connected');
      return result;
    } catch (error) {
      console.error('Failed to start stream:', error);
      setConnectionStatus('error');
      throw error;
    }
  }, []);

  const stopStream = useCallback(async () => {
    try {
      await streamService.stopStream();
      setIsLive(false);
      setStreamData(null);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Failed to stop stream:', error);
      throw error;
    }
  }, []);

  const sendChatMessage = useCallback(async (message, user) => {
    try {
      const chatMessage = {
        text: message,
        user: user.displayName || user.email?.split('@')[0] || 'Guest',
        userId: user.uid,
        timestamp: new Date().toISOString(),
        isModerator: isAdmin
      };
      
      // Emit to socket
      socketService.emit('chatMessage', chatMessage);
      
      // Also add to local state immediately for better UX
      setChatMessages(prev => [chatMessage, ...prev.slice(0, 99)]);
    } catch (error) {
      console.error('Failed to send chat message:', error);
      throw error;
    }
  }, [isAdmin]);

  const likeStream = useCallback(async () => {
    try {
      const newLikes = streamStats.likes + 1;
      setStreamStats(prev => ({ ...prev, likes: newLikes }));
      
      // Emit to socket
      if (streamData?.id) {
        socketService.emit('like', { streamId: streamData.id });
      }
    } catch (error) {
      console.error('Failed to like stream:', error);
    }
  }, [streamData?.id, streamStats.likes]);

  const shareStream = useCallback(async () => {
    try {
      const newShares = streamStats.shares + 1;
      setStreamStats(prev => ({ ...prev, shares: newShares }));
      
      // Emit to socket
      if (streamData?.id) {
        socketService.emit('share', { streamId: streamData.id });
      }
    } catch (error) {
      console.error('Failed to share stream:', error);
    }
  }, [streamData?.id, streamStats.shares]);

  const submitPrayerRequest = useCallback(async () => {
    try {
      const newPrayers = streamStats.prayers + 1;
      setStreamStats(prev => ({ ...prev, prayers: newPrayers }));
      
      // Emit to socket
      if (streamData?.id) {
        socketService.emit('prayer', { streamId: streamData.id });
      }
    } catch (error) {
      console.error('Failed to submit prayer request:', error);
    }
  }, [streamData?.id, streamStats.prayers]);

  const checkAdminStatus = useCallback(async (userId) => {
    try {
      // For testing, set some users as admin
      const adminEmails = ['admin@platformoffaith.com', 'pastor@platformoffaith.com'];
      const isUserAdmin = adminEmails.includes(userId);
      setIsAdmin(isUserAdmin);
      return isUserAdmin;
    } catch (error) {
      console.error('Failed to check admin status:', error);
      setIsAdmin(false);
      return false;
    }
  }, []);

  // Sample chat messages
  useEffect(() => {
    const sampleMessages = [
      {
        id: '1',
        user: 'Church Moderator',
        text: 'Welcome to Jesus Christ Is Lord Online Church! We\'re currently offline. Our next service is Sunday at 10:00 AM.',
        timestamp: new Date(Date.now() - 300000),
        isModerator: true,
        isPrayer: false
      },
      {
        id: '2',
        user: 'Sarah M.',
        text: 'Looking forward to the next service! This platform has been such a blessing 🙏',
        timestamp: new Date(Date.now() - 240000),
        isModerator: false,
        isPrayer: false
      },
      {
        id: '3',
        user: 'Mike T.',
        text: 'Can someone pray for my job situation? Thank you church family.',
        timestamp: new Date(Date.now() - 180000),
        isModerator: false,
        isPrayer: true
      },
      {
        id: '4',
        user: 'Church Moderator',
        text: 'We\'re praying for you Mike! Remember Jeremiah 29:11 - God has plans to prosper you.',
        timestamp: new Date(Date.now() - 120000),
        isModerator: true,
        isPrayer: false
      }
    ];
    setChatMessages(sampleMessages);
  }, []);

  const value = {
    isLive,
    viewers,
    streamData,
    chatMessages,
    upcomingEvents,
    isAdmin,
    connectionStatus,
    streamStats,
    startStream,
    stopStream,
    sendChatMessage,
    likeStream,
    shareStream,
    submitPrayerRequest,
    checkAdminStatus,
    setConnectionStatus
  };

  return (
    <StreamContext.Provider value={value}>
      {children}
    </StreamContext.Provider>
  );
};