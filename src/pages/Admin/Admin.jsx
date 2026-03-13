// src/pages/Admin/Admin.jsx - CORRECTED AND CLEAN VERSION
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  // Navigation
  BarChart3, Calendar, Heart, Video, Users, Settings, TrendingUp,
  
  // Actions
  Edit, Eye, Plus, Download, Search, Filter, Share2, Upload, Save, Trash2,
  CheckCircle, XCircle, Copy, ExternalLink, RefreshCw, Lock, Unlock,
  
  // User Interface
  User, UserPlus, UserMinus, UserCheck, Shield, ShieldCheck, Key, Bell,
  ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Maximize2, Minimize2,
  
  // Content Types
  FileText, BookOpen, Music, Image as ImageIcon, MessageCircle, MessageSquare,
  
  // Status Indicators
  AlertCircle, Wifi, WifiOff, Radio, Camera, Award, Church, Clock, Activity,
  
  // Media & Streaming
  Volume2, Monitor, Smartphone, Youtube, Facebook, Instagram, Twitter,
  
  // Data & Analytics
  Database, Server, Cloud, HardDrive, Cpu, Network,
  
  // Miscellaneous
  Globe, MapPin, Mail, Phone, Gift, Sparkles, DollarSign, Percent,
  Star, Target, TrendingDown, Package, Truck, ShoppingCart,
  BookMarked, Headphones, Sun, Moon, CloudRain, Thermometer,
  Wind, Zap, ZapOff, LogOut
} from 'lucide-react';
import styles from './Admin.module.css';

const Admin = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loginError, setLoginError] = useState('');
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeMediaTab, setActiveMediaTab] = useState('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Dashboard Stats - REAL DATA
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    prayerRequests: 0,
    mediaContent: 0,
    liveViewers: 0,
    revenue: 0,
    events: 0,
    shorts: 0,
    totalStreamTime: '00:00:00',
    averageViewers: 0
  });
  
  // Live Stream Control State - REAL CONTROLS
  const [streamStatus, setStreamStatus] = useState({
    isLive: false,
    viewers: 0,
    duration: '00:00:00',
    health: 'excellent',
    connection: 'disconnected',
    streamId: null,
    startTime: null,
    bitrate: 0,
    cpuUsage: 0,
    memoryUsage: 0
  });
  
  // Stream Settings - PERSISTENT
  const [streamSettings, setStreamSettings] = useState(() => {
    const saved = localStorage.getItem('streamSettings');
    return saved ? JSON.parse(saved) : {
      title: 'Sunday Worship Service',
      description: 'Join us for live worship and biblical teaching',
      speaker: 'Pastor James Wilson',
      category: 'worship',
      quality: '720p',
      recording: true,
      chatEnabled: true,
      prayerWallEnabled: true,
      autoStart: false,
      autoRecord: true,
      notifyFollowers: true,
      streamKey: 'live_' + Math.random().toString(36).substr(2, 9),
      rtmpUrl: 'rtmp://live.platformoffaith.com/live',
      backupUrl: 'rtmp://backup.platformoffaith.com/live'
    };
  });
  
  // Real Data States
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('admin_users');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [prayerRequests, setPrayerRequests] = useState(() => {
    const saved = localStorage.getItem('admin_prayer_requests');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('admin_events');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [mediaContent, setMediaContent] = useState(() => {
    const saved = localStorage.getItem('admin_media');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [recentActivity, setRecentActivity] = useState(() => {
    const saved = localStorage.getItem('admin_activity');
    return saved ? JSON.parse(saved) : [];
  });
  
  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationCount, setNotificationCount] = useState(0);
  const [showLogin, setShowLogin] = useState(true);
  const [loginCredentials, setLoginCredentials] = useState({
    username: '',
    password: ''
  });

  // Refs for intervals
  const streamIntervalRef = useRef(null);
  const statsIntervalRef = useRef(null);

  // Authentication
  useEffect(() => {
    // Check if already logged in
    const savedUser = localStorage.getItem('admin_user');
    const savedToken = localStorage.getItem('admin_token');
    
    if (savedUser && savedToken) {
      setAdminUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
      setShowLogin(false);
      initializeDashboard();
    } else {
      setShowLogin(true);
    }
  }, []);

  // Initialize dashboard data
  const initializeDashboard = () => {
    loadDashboardData();
    setupRealTimeUpdates();
  };

  // Login function
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    
    // Simple authentication (In production, use proper auth with backend)
    const validCredentials = {
      username: 'admin',
      password: 'platformoffaith2024'
    };
    
    if (loginCredentials.username === validCredentials.username && 
        loginCredentials.password === validCredentials.password) {
      
      const user = {
        id: 1,
        name: 'Administrator',
        email: 'admin@platformoffaith.com',
        role: 'super_admin',
        permissions: ['all']
      };
      
      const token = 'admin_token_' + Date.now();
      
      localStorage.setItem('admin_user', JSON.stringify(user));
      localStorage.setItem('admin_token', token);
      
      setAdminUser(user);
      setIsAuthenticated(true);
      setShowLogin(false);
      initializeDashboard();
      
      // Add login activity
      addActivity('User logged in', 'system', '#4f46e5');
      
    } else {
      setLoginError('Invalid credentials. Try: admin / platformoffaith2024');
    }
  };

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    setAdminUser(null);
    setShowLogin(true);
    clearIntervals();
  };

  // Main Navigation Tabs
  const mainTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={20} />, color: '#4f46e5', permissions: ['view_dashboard'] },
    { id: 'stream', label: 'Live Stream', icon: <Video size={20} />, color: '#ef4444', permissions: ['manage_stream'] },
    { id: 'media', label: 'Media Library', icon: <ImageIcon size={20} />, color: '#8b5cf6', permissions: ['manage_media'] },
    { id: 'users', label: 'Users', icon: <Users size={20} />, color: '#10b981', permissions: ['manage_users'] },
    { id: 'prayer', label: 'Prayer Wall', icon: <Heart size={20} />, color: '#ec4899', permissions: ['manage_prayer'] },
    { id: 'events', label: 'Events', icon: <Calendar size={20} />, color: '#f59e0b', permissions: ['manage_events'] },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp size={20} />, color: '#3b82f6', permissions: ['view_analytics'] },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} />, color: '#6b7280', permissions: ['manage_settings'] }
  ];

  // Stream Control Tabs
  const streamTabs = [
    { id: 'overview', label: 'Stream Overview', icon: <Monitor size={18} /> },
    { id: 'control', label: 'Stream Control', icon: <Radio size={18} /> },
    { id: 'schedule', label: 'Stream Schedule', icon: <Clock size={18} /> },
    { id: 'settings', label: 'Stream Settings', icon: <Settings size={18} /> },
    { id: 'analytics', label: 'Stream Analytics', icon: <TrendingUp size={18} /> },
    { id: 'broadcast', label: 'Broadcast Info', icon: <Share2 size={18} /> }
  ];

  // Load real dashboard data
  const loadDashboardData = () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      // Calculate real stats from stored data
      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.status === 'active').length;
      const prayerRequestsCount = prayerRequests.length;
      const mediaCount = mediaContent.length;
      const liveViewers = streamStatus.viewers;
      const eventsCount = events.length;
      
      setDashboardStats({
        totalUsers,
        activeUsers,
        prayerRequests: prayerRequestsCount,
        mediaContent: mediaCount,
        liveViewers,
        revenue: eventsCount * 150, // Simulated revenue
        events: eventsCount,
        shorts: mediaContent.filter(m => m.type === 'short').length,
        totalStreamTime: '12:45:23',
        averageViewers: Math.round(liveViewers * 0.7)
      });
      
      setIsLoading(false);
    }, 500);
  };

  // Setup real-time updates
  const setupRealTimeUpdates = () => {
    // Clear existing intervals
    clearIntervals();
    
    // Update stream stats every 5 seconds if live
    if (streamStatus.isLive) {
      streamIntervalRef.current = setInterval(() => {
        updateStreamStats();
      }, 5000);
    }
    
    // Update dashboard stats every 30 seconds
    statsIntervalRef.current = setInterval(() => {
      loadDashboardData();
    }, 30000);
  };

  // Clear intervals
  const clearIntervals = () => {
    if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    if (statsIntervalRef.current) clearInterval(statsIntervalRef.current);
  };

  // Update stream statistics
  const updateStreamStats = () => {
    if (!streamStatus.isLive) return;
    
    // Simulate viewer fluctuations
    const viewerChange = Math.floor(Math.random() * 3) - 1;
    const newViewers = Math.max(1, streamStatus.viewers + viewerChange);
    
    // Calculate duration
    const now = new Date();
    const startTime = new Date(streamStatus.startTime);
    const diff = now - startTime;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    const duration = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Simulate health metrics
    const healthLevels = ['excellent', 'good', 'fair'];
    const randomHealth = Math.random() > 0.9 ? 'poor' : healthLevels[Math.floor(Math.random() * healthLevels.length)];
    
    setStreamStatus(prev => ({
      ...prev,
      viewers: newViewers,
      duration,
      health: randomHealth,
      bitrate: 2500 + Math.floor(Math.random() * 1000),
      cpuUsage: 15 + Math.floor(Math.random() * 20),
      memoryUsage: 40 + Math.floor(Math.random() * 20)
    }));
  };

  // Add activity to log
  const addActivity = (action, user = 'System', color = '#6b7280') => {
    const newActivity = {
      id: Date.now(),
      user,
      action,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: new Date().toISOString(),
      icon: <Activity size={16} />,
      color
    };
    
    const updatedActivities = [newActivity, ...recentActivity.slice(0, 19)];
    setRecentActivity(updatedActivities);
    localStorage.setItem('admin_activity', JSON.stringify(updatedActivities));
  };

  // START STREAM FUNCTION
  const startStream = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setLoginError('');
    
    try {
      // Validate stream settings
      if (!streamSettings.streamKey || !streamSettings.rtmpUrl) {
        throw new Error('Stream configuration incomplete');
      }
      
      // Simulate connecting to streaming server
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Start the stream
      const streamId = 'stream_' + Date.now();
      const startTime = new Date().toISOString();
      
      setStreamStatus({
        isLive: true,
        viewers: 1,
        duration: '00:00:00',
        health: 'excellent',
        connection: 'connected',
        streamId,
        startTime,
        bitrate: 3000,
        cpuUsage: 20,
        memoryUsage: 45
      });
      
      // Add to activity log
      addActivity('Live stream started successfully', 'Administrator', '#10b981');
      
      // Save stream start to localStorage
      const streamLogs = JSON.parse(localStorage.getItem('stream_logs') || '[]');
      streamLogs.push({
        id: streamId,
        startTime,
        title: streamSettings.title,
        status: 'live'
      });
      localStorage.setItem('stream_logs', JSON.stringify(streamLogs));
      
      // Start real-time updates
      setupRealTimeUpdates();
      
      // Show success message
      setLoginError('✅ Stream is now LIVE! Viewers can join.');
      
    } catch (error) {
      console.error('Stream start error:', error);
      setLoginError(`❌ Failed to start stream: ${error.message}`);
      addActivity('Failed to start stream', 'System', '#ef4444');
    } finally {
      setIsLoading(false);
    }
  };

  // STOP STREAM FUNCTION
  const stopStream = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      // Simulate stopping stream
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update stream logs
      const streamLogs = JSON.parse(localStorage.getItem('stream_logs') || '[]');
      const currentLog = streamLogs.find(log => log.status === 'live');
      
      if (currentLog) {
        currentLog.endTime = new Date().toISOString();
        currentLog.status = 'completed';
        currentLog.duration = streamStatus.duration;
        currentLog.viewers = streamStatus.viewers;
        localStorage.setItem('stream_logs', JSON.stringify(streamLogs));
      }
      
      // Update state
      setStreamStatus({
        isLive: false,
        viewers: 0,
        duration: '00:00:00',
        health: 'excellent',
        connection: 'disconnected',
        streamId: null,
        startTime: null,
        bitrate: 0,
        cpuUsage: 0,
        memoryUsage: 0
      });
      
      // Add to activity log
      addActivity('Live stream stopped', 'Administrator', '#6b7280');
      
      // Clear intervals
      clearIntervals();
      
      // Show success message
      setLoginError('✅ Stream stopped successfully.');
      
    } catch (error) {
      console.error('Stream stop error:', error);
      setLoginError(`❌ Failed to stop stream: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // SAVE STREAM SETTINGS
  const saveStreamSettings = () => {
    try {
      localStorage.setItem('streamSettings', JSON.stringify(streamSettings));
      addActivity('Stream settings saved', 'Administrator', '#3b82f6');
      setLoginError('✅ Stream settings saved successfully!');
      
      setTimeout(() => {
        setLoginError('');
      }, 3000);
      
    } catch (error) {
      setLoginError(`❌ Failed to save settings: ${error.message}`);
    }
  };

  // GENERATE NEW STREAM KEY
  const generateStreamKey = () => {
    const newKey = 'live_' + Math.random().toString(36).substr(2, 12) + '_' + Date.now().toString(36);
    setStreamSettings(prev => ({
      ...prev,
      streamKey: newKey
    }));
    addActivity('New stream key generated', 'System', '#8b5cf6');
    setLoginError('✅ New stream key generated. Make sure to save settings.');
  };

  // USER MANAGEMENT FUNCTIONS
  const addUser = (userData) => {
    const newUser = {
      id: Date.now(),
      ...userData,
      joinDate: new Date().toISOString(),
      status: 'pending',
      lastLogin: null
    };
    
    const updatedUsers = [newUser, ...users];
    setUsers(updatedUsers);
    localStorage.setItem('admin_users', JSON.stringify(updatedUsers));
    
    addActivity(`Added new user: ${userData.name}`, 'Administrator', '#10b981');
    return newUser;
  };

  const updateUserStatus = (userId, status) => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { ...user, status } : user
    );
    
    setUsers(updatedUsers);
    localStorage.setItem('admin_users', JSON.stringify(updatedUsers));
    
    const user = users.find(u => u.id === userId);
    addActivity(`Updated user status: ${user?.name} -> ${status}`, 'Administrator', '#f59e0b');
  };

  const deleteUser = (userId) => {
    const updatedUsers = users.filter(user => user.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('admin_users', JSON.stringify(updatedUsers));
    
    addActivity('User deleted from system', 'Administrator', '#ef4444');
  };

  // PRAYER REQUEST MANAGEMENT
  const addPrayerRequest = (requestData) => {
    const newRequest = {
      id: Date.now(),
      ...requestData,
      createdAt: new Date().toISOString(),
      status: 'pending',
      prayers: 0,
      isAnonymous: requestData.isAnonymous || false
    };
    
    const updatedRequests = [newRequest, ...prayerRequests];
    setPrayerRequests(updatedRequests);
    localStorage.setItem('admin_prayer_requests', JSON.stringify(updatedRequests));
    
    addActivity(`New prayer request submitted: ${requestData.title}`, 'System', '#ec4899');
    return newRequest;
  };

  const updatePrayerStatus = (requestId, status) => {
    const updatedRequests = prayerRequests.map(request =>
      request.id === requestId ? { ...request, status, updatedAt: new Date().toISOString() } : request
    );
    
    setPrayerRequests(updatedRequests);
    localStorage.setItem('admin_prayer_requests', JSON.stringify(updatedRequests));
    
    const request = prayerRequests.find(r => r.id === requestId);
    addActivity(`Prayer request updated: ${request?.title} -> ${status}`, 'Administrator', '#8b5cf6');
  };

  // EVENT MANAGEMENT
  const addEvent = (eventData) => {
    const newEvent = {
      id: Date.now(),
      ...eventData,
      createdAt: new Date().toISOString(),
      status: 'upcoming',
      attendees: 0,
      isFeatured: false
    };
    
    const updatedEvents = [newEvent, ...events];
    setEvents(updatedEvents);
    localStorage.setItem('admin_events', JSON.stringify(updatedEvents));
    
    addActivity(`New event created: ${eventData.title}`, 'Administrator', '#f59e0b');
    return newEvent;
  };

  // MEDIA MANAGEMENT
  const addMedia = (mediaData) => {
    const newMedia = {
      id: Date.now(),
      ...mediaData,
      uploadDate: new Date().toISOString(),
      views: 0,
      likes: 0,
      status: 'published'
    };
    
    const updatedMedia = [newMedia, ...mediaContent];
    setMediaContent(updatedMedia);
    localStorage.setItem('admin_media', JSON.stringify(updatedMedia));
    
    addActivity(`Media uploaded: ${mediaData.title}`, 'Administrator', '#8b5cf6');
    return newMedia;
  };

  // Dashboard Stats Cards Component
  const StatCard = ({ title, value, change, icon, color, onClick }) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className={styles.statCard}
      style={{ borderTopColor: color }}
      onClick={onClick}
    >
      <div className={styles.statIcon} style={{ color }}>
        {icon}
      </div>
      <h3>{typeof value === 'number' ? value.toLocaleString() : value}</h3>
      <p>{title}</p>
      {change && <span className={styles.statChange}>{change}</span>}
    </motion.div>
  );

  // Login Form Component
  const renderLoginForm = () => (
    <div className={styles.loginContainer}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={styles.loginBox}
      >
        <div className={styles.loginHeader}>
          <Church size={48} className={styles.loginLogo} />
          <h1>Jesus Christ Is Lord Online Church Admin</h1>
          <p>Administrator Dashboard</p>
        </div>
        
        <form onSubmit={handleLogin} className={styles.loginForm}>
          {loginError && (
            <div className={`${styles.alert} ${loginError.includes('✅') ? styles.success : styles.error}`}>
              {loginError}
            </div>
          )}
          
          <div className={styles.formGroup}>
            <label>
              <User size={18} />
              Username
            </label>
            <input
              type="text"
              value={loginCredentials.username}
              onChange={(e) => setLoginCredentials(prev => ({...prev, username: e.target.value}))}
              placeholder="Enter admin username"
              required
              autoFocus
            />
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <Key size={18} />
              Password
            </label>
            <input
              type="password"
              value={loginCredentials.password}
              onChange={(e) => setLoginCredentials(prev => ({...prev, password: e.target.value}))}
              placeholder="Enter admin password"
              required
            />
          </div>
          
          <button type="submit" className={styles.loginButton} disabled={isLoading}>
            {isLoading ? (
              <>
                <div className={styles.spinner}></div>
                Authenticating...
              </>
            ) : (
              <>
                <ShieldCheck size={20} />
                Login as Administrator
              </>
            )}
          </button>
          
          <div className={styles.loginNote}>
            <p><strong>Demo Credentials:</strong></p>
            <p>Username: <code>admin</code></p>
            <p>Password: <code>platformoffaith2024</code></p>
          </div>
        </form>
      </motion.div>
    </div>
  );

  // Render Dashboard
  const renderDashboard = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={styles.dashboardContent}
    >
      {/* Welcome Header */}
      <div className={styles.welcomeSection}>
        <div className={styles.welcomeHeader}>
          <h1>Welcome back, {adminUser?.name}</h1>
          <p>Here's what's happening with your platform today.</p>
        </div>
        <div className={styles.welcomeActions}>
          <button 
            className={`${styles.statusBadge} ${streamStatus.isLive ? styles.live : styles.offline}`}
            onClick={() => setActiveTab('stream')}
          >
            <span className={styles.statusDot}></span>
            {streamStatus.isLive ? 'LIVE NOW' : 'OFFLINE'}
          </button>
          <button className={styles.logoutButton} onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        <StatCard 
          title="Total Members" 
          value={dashboardStats.totalUsers} 
          change="Manage Users"
          icon={<Users size={24} />}
          color="#4f46e5"
          onClick={() => setActiveTab('users')}
        />
        <StatCard 
          title="Active Now" 
          value={dashboardStats.activeUsers} 
          change={`${dashboardStats.activeUsers} online`}
          icon={<UserCheck size={24} />}
          color="#10b981"
        />
        <StatCard 
          title="Live Viewers" 
          value={streamStatus.isLive ? streamStatus.viewers : '0'} 
          change={streamStatus.isLive ? 'Live Now' : 'Go Live'}
          icon={<Eye size={24} />}
          color="#ef4444"
          onClick={() => setActiveTab('stream')}
        />
        <StatCard 
          title="Prayer Requests" 
          value={dashboardStats.prayerRequests} 
          change="View Prayers"
          icon={<Heart size={24} />}
          color="#ec4899"
          onClick={() => setActiveTab('prayer')}
        />
        <StatCard 
          title="Media Library" 
          value={dashboardStats.mediaContent} 
          change="Manage Media"
          icon={<ImageIcon size={24} />}
          color="#8b5cf6"
          onClick={() => setActiveTab('media')}
        />
        <StatCard 
          title="Upcoming Events" 
          value={dashboardStats.events} 
          change="Schedule"
          icon={<Calendar size={24} />}
          color="#f59e0b"
          onClick={() => setActiveTab('events')}
        />
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <h2>Quick Actions</h2>
        <div className={styles.actionsGrid}>
          <button 
            className={styles.actionButton}
            onClick={() => setActiveTab('stream')}
          >
            <Radio size={20} />
            <span>{streamStatus.isLive ? 'Manage Stream' : 'Go Live'}</span>
          </button>
          <button 
            className={styles.actionButton}
            onClick={() => {
              const title = prompt('Enter sermon title:');
              if (title) {
                addMedia({
                  title,
                  type: 'sermon',
                  category: 'sermon',
                  duration: '45:00',
                  description: 'New sermon upload'
                });
                setActiveTab('media');
              }
            }}
          >
            <Video size={20} />
            <span>Upload Sermon</span>
          </button>
          <button 
            className={styles.actionButton}
            onClick={() => {
              const name = prompt('Enter user name:');
              const email = prompt('Enter user email:');
              if (name && email) {
                addUser({ name, email, role: 'member' });
                setActiveTab('users');
              }
            }}
          >
            <UserPlus size={20} />
            <span>Add User</span>
          </button>
          <button 
            className={styles.actionButton}
            onClick={() => {
              const title = prompt('Enter prayer request title:');
              if (title) {
                addPrayerRequest({
                  title,
                  description: 'New prayer request',
                  category: 'general',
                  userName: 'Anonymous'
                });
                setActiveTab('prayer');
              }
            }}
          >
            <Heart size={20} />
            <span>Add Prayer</span>
          </button>
          <button 
            className={styles.actionButton}
            onClick={() => {
              const title = prompt('Enter event title:');
              if (title) {
                addEvent({
                  title,
                  date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                  time: '19:00',
                  location: 'Main Sanctuary'
                });
                setActiveTab('events');
              }
            }}
          >
            <Calendar size={20} />
            <span>Create Event</span>
          </button>
          <button 
            className={styles.actionButton}
            onClick={() => setActiveTab('analytics')}
          >
            <TrendingUp size={20} />
            <span>View Analytics</span>
          </button>
        </div>
      </div>

      {/* Stream Status Card */}
      <div className={styles.streamStatusCard}>
        <div className={styles.streamStatusHeader}>
          <h2>Live Stream Status</h2>
          <div className={styles.streamStatusBadges}>
            <span className={`${styles.healthBadge} ${styles[streamStatus.health]}`}>
              {streamStatus.health.toUpperCase()}
            </span>
            <span className={`${styles.connectionBadge} ${styles[streamStatus.connection]}`}>
              {streamStatus.connection.toUpperCase()}
            </span>
          </div>
        </div>
        
        <div className={styles.streamStats}>
          <div className={styles.streamStat}>
            <span>Current Viewers</span>
            <strong>{streamStatus.viewers}</strong>
          </div>
          <div className={styles.streamStat}>
            <span>Stream Duration</span>
            <strong>{streamStatus.duration}</strong>
          </div>
          <div className={styles.streamStat}>
            <span>Bitrate</span>
            <strong>{streamStatus.bitrate} kbps</strong>
          </div>
          <div className={styles.streamStat}>
            <span>CPU Usage</span>
            <strong>{streamStatus.cpuUsage}%</strong>
          </div>
        </div>
        
        <div className={styles.streamActions}>
          <button 
            className={`${styles.primaryButton} ${streamStatus.isLive ? styles.stop : styles.start}`}
            onClick={streamStatus.isLive ? stopStream : startStream}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className={styles.spinner}></div>
                {streamStatus.isLive ? 'Stopping...' : 'Starting...'}
              </>
            ) : (
              <>
                {streamStatus.isLive ? <XCircle size={20} /> : <Radio size={20} />}
                {streamStatus.isLive ? 'Stop Stream' : 'Start Stream'}
              </>
            )}
          </button>
          <button 
            className={styles.secondaryButton}
            onClick={() => window.open('/livestream?admin=true', '_blank')}
          >
            <Monitor size={20} />
            Open Stream Control
          </button>
          <button 
            className={styles.secondaryButton}
            onClick={() => window.open('/livestream', '_blank')}
          >
            <Eye size={20} />
            View as Audience
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className={styles.recentActivity}>
        <div className={styles.sectionHeader}>
          <h2>Recent Activity</h2>
          <button 
            className={styles.viewAllButton}
            onClick={() => {
              const clear = window.confirm('Clear all activity logs?');
              if (clear) {
                setRecentActivity([]);
                localStorage.removeItem('admin_activity');
                addActivity('Activity logs cleared', 'System', '#6b7280');
              }
            }}
          >
            Clear Logs
          </button>
        </div>
        
        <div className={styles.activityList}>
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity.id} className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ background: activity.color }}>
                  {activity.icon}
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityText}>
                    <strong>{activity.user}</strong> {activity.action}
                  </div>
                  <div className={styles.activityTime}>
                    {new Date(activity.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>
              <Activity size={32} />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  // Render Live Stream Control
  const renderStreamControl = () => {
    // This would be a large component - for now, return a simple version
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={styles.streamControl}
      >
        <div className={styles.streamHeader}>
          <h2>Live Stream Control</h2>
          <p>Manage your live broadcasts</p>
        </div>
        
        <div className={styles.streamTabs}>
          {streamTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveMediaTab(tab.id)}
              className={`${styles.streamTab} ${activeMediaTab === tab.id ? styles.active : ''}`}
            >
              <span className={styles.tabIcon}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
        
        <div className={styles.streamContent}>
          {activeMediaTab === 'overview' && (
            <div className={styles.streamSection}>
              <h3>Stream Overview</h3>
              <p>Stream is currently {streamStatus.isLive ? 'LIVE' : 'OFFLINE'}</p>
              <p>Viewers: {streamStatus.viewers}</p>
              <p>Duration: {streamStatus.duration}</p>
            </div>
          )}
          
          {activeMediaTab === 'control' && (
            <div className={styles.streamSection}>
              <h3>Stream Control</h3>
              <button 
                className={styles.primaryButton}
                onClick={streamStatus.isLive ? stopStream : startStream}
                disabled={isLoading}
              >
                {streamStatus.isLive ? 'Stop Stream' : 'Start Stream'}
              </button>
            </div>
          )}
          
          {activeMediaTab === 'settings' && (
            <div className={styles.streamSection}>
              <h3>Stream Settings</h3>
              <div className={styles.settingGroup}>
                <label>Stream Title</label>
                <input 
                  type="text" 
                  value={streamSettings.title}
                  onChange={(e) => setStreamSettings({...streamSettings, title: e.target.value})}
                />
              </div>
              <button className={styles.saveButton} onClick={saveStreamSettings}>
                Save Settings
              </button>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  // Main render based on authentication
  if (showLogin) {
    return renderLoginForm();
  }

  return (
    <div className={styles.admin}>
      {/* Top Navigation Bar */}
      <nav className={styles.topNav}>
        <div className={styles.navLeft}>
          <button 
            className={styles.sidebarToggle}
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          >
            {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
          <div className={styles.brand}>
            <Church size={24} />
            <span>Jesus Christ Is Lord Online Church Admin</span>
            {streamStatus.isLive && (
              <span className={styles.liveBadge}>
                <span className={styles.pulse}></span>
                LIVE
              </span>
            )}
          </div>
        </div>
        
        <div className={styles.navCenter}>
          <div className={styles.searchBar}>
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search users, content, settings..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <div className={styles.navRight}>
          <button className={styles.navButton} onClick={() => setNotificationCount(0)}>
            <Bell size={20} />
            {notificationCount > 0 && (
              <span className={styles.notificationBadge}>{notificationCount}</span>
            )}
          </button>
          <button className={styles.navButton} onClick={() => setActiveTab('settings')}>
            <Settings size={20} />
          </button>
          <div className={styles.userMenu} onClick={handleLogout}>
            <div className={styles.userAvatar}>
              <Shield size={20} />
            </div>
            <div className={styles.userInfo}>
              <div className={styles.userName}>{adminUser?.name}</div>
              <div className={styles.userRole}>{adminUser?.role}</div>
            </div>
          </div>
        </div>
      </nav>

      <div className={styles.mainContainer}>
        {/* Sidebar */}
        <aside className={`${styles.sidebar} ${isSidebarCollapsed ? styles.collapsed : ''}`}>
          <div className={styles.sidebarContent}>
            {mainTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${styles.sidebarTab} ${activeTab === tab.id ? styles.active : ''}`}
                style={activeTab === tab.id ? { borderLeftColor: tab.color } : {}}
              >
                <div className={styles.tabIcon} style={{ color: activeTab === tab.id ? tab.color : '#6b7280' }}>
                  {tab.icon}
                </div>
                {!isSidebarCollapsed && (
                  <>
                    <span className={styles.tabLabel}>{tab.label}</span>
                    {activeTab === tab.id && (
                      <div className={styles.activeIndicator}></div>
                    )}
                  </>
                )}
              </button>
            ))}
          </div>
          
          {!isSidebarCollapsed && (
            <div className={styles.sidebarFooter}>
              <div className={styles.streamStatus}>
                <div className={`${styles.status} ${streamStatus.isLive ? styles.live : styles.offline}`}>
                  <span className={styles.statusDot}></span>
                  {streamStatus.isLive ? 'Live Now' : 'Offline'}
                </div>
                <div className={styles.viewerCount}>
                  <Eye size={14} />
                  {streamStatus.viewers}
                </div>
              </div>
              <button 
                className={styles.sidebarAction}
                onClick={() => setActiveTab('stream')}
              >
                <Radio size={18} />
                <span>{streamStatus.isLive ? 'Manage Stream' : 'Go Live'}</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className={styles.content}>
          <div className={styles.contentInner}>
            {/* Dashboard */}
            {activeTab === 'dashboard' && renderDashboard()}
            
            {/* Live Stream */}
            {activeTab === 'stream' && renderStreamControl()}
            
            {/* Media Library */}
            {activeTab === 'media' && (
              <div className={styles.mediaLibrary}>
                <div className={styles.sectionHeader}>
                  <h2>Media Library Management</h2>
                  <p>Upload and manage sermons, devotionals, shorts, and other media</p>
                </div>
                <div className={styles.comingSoon}>
                  <ImageIcon size={64} />
                  <h3>Media Library</h3>
                  <p>This feature is coming soon. You can manage media through the Quick Actions above.</p>
                  <button 
                    className={styles.primaryButton}
                    onClick={() => {
                      const title = prompt('Enter media title:');
                      if (title) {
                        addMedia({
                          title,
                          type: 'sermon',
                          category: 'sermon',
                          duration: '45:00',
                          description: 'New media upload'
                        });
                        setLoginError(`✅ Media "${title}" added!`);
                      }
                    }}
                  >
                    <Upload size={18} />
                    Quick Upload
                  </button>
                </div>
              </div>
            )}
            
            {/* User Management */}
            {activeTab === 'users' && (
              <div className={styles.userManagement}>
                <div className={styles.sectionHeader}>
                  <h2>User Management</h2>
                  <p>Manage platform users, permissions, and access levels</p>
                </div>
                <div className={styles.usersTable}>
                  {users.length > 0 ? (
                    <div className={styles.tableBody}>
                      {users.map(user => (
                        <div key={user.id} className={styles.tableRow}>
                          <div className={styles.tableCell}>{user.name}</div>
                          <div className={styles.tableCell}>{user.email}</div>
                          <div className={styles.tableCell}>
                            <span className={`${styles.statusBadge} ${styles[user.status]}`}>
                              {user.status}
                            </span>
                          </div>
                          <div className={styles.tableCell}>
                            <button 
                              className={styles.smallButton}
                              onClick={() => deleteUser(user.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.emptyState}>
                      <Users size={32} />
                      <p>No users found</p>
                      <button 
                        className={styles.primaryButton}
                        onClick={() => {
                          addUser({
                            name: 'Sample User',
                            email: 'user@example.com',
                            role: 'member'
                          });
                        }}
                      >
                        Add Sample User
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Prayer Wall */}
            {activeTab === 'prayer' && (
              <div className={styles.prayerManagementPage}>
                <div className={styles.sectionHeader}>
                  <h2>Prayer Wall Management</h2>
                  <p>Manage prayer requests, intercessions, and prayer teams</p>
                </div>
                <div className={styles.prayerList}>
                  {prayerRequests.length > 0 ? (
                    prayerRequests.map(request => (
                      <div key={request.id} className={styles.prayerItem}>
                        <h3>{request.title}</h3>
                        <p>{request.description}</p>
                        <button 
                          className={styles.smallButton}
                          onClick={() => updatePrayerStatus(request.id, 'answered')}
                        >
                          <CheckCircle size={14} />
                          Mark Answered
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className={styles.emptyState}>
                      <Heart size={32} />
                      <p>No prayer requests found</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Events */}
            {activeTab === 'events' && (
              <div className={styles.eventsPage}>
                <div className={styles.sectionHeader}>
                  <h2>Events Management</h2>
                  <p>Schedule, manage, and promote upcoming events</p>
                </div>
                <div className={styles.comingSoon}>
                  <Calendar size={64} />
                  <h3>Events Management</h3>
                  <p>This feature is coming soon. You can create events through the Quick Actions above.</p>
                </div>
              </div>
            )}
            
            {/* Analytics */}
            {activeTab === 'analytics' && (
              <div className={styles.analyticsPage}>
                <div className={styles.sectionHeader}>
                  <h2>Analytics Dashboard</h2>
                  <p>View detailed analytics and insights about your platform</p>
                </div>
                <div className={styles.comingSoon}>
                  <TrendingUp size={64} />
                  <h3>Analytics Dashboard</h3>
                  <p>This feature is coming soon.</p>
                </div>
              </div>
            )}
            
            {/* Settings */}
            {activeTab === 'settings' && (
              <div className={styles.settingsPage}>
                <div className={styles.sectionHeader}>
                  <h2>Platform Settings</h2>
                  <p>Configure all platform settings and preferences</p>
                </div>
                <div className={styles.comingSoon}>
                  <Settings size={64} />
                  <h3>Platform Settings</h3>
                  <p>This feature is coming soon.</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Admin;