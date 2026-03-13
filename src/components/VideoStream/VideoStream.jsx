// src/pages/LiveStream/LiveStream.jsx (Minimal Working Version)
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, MessageCircle, Share2, Heart, Calendar, 
  Clock, Play, Church, AlertCircle, Bell
} from 'lucide-react';
import styles from '../LiveStream/LiveStream.module.css';

const LiveStream = () => {
  const [isLive, setIsLive] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [streamTitle, setStreamTitle] = useState('Sunday Worship Service');
  const [streamDescription, setStreamDescription] = useState('Join Jesus Christ Is Lord Online Church for powerful worship and biblical teaching');
  const [likes, setLikes] = useState(0);
  const [shares, setShares] = useState(0);
  const [prayers, setPrayers] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [streamTime, setStreamTime] = useState('00:00:00');

  // Sample data
  useEffect(() => {
    const sampleMessages = [
      {
        id: 1,
        user: "Church Moderator",
        text: "Welcome to Jesus Christ Is Lord Online Church! We're currently offline.",
        timestamp: new Date(Date.now() - 300000),
        isModerator: true
      },
      {
        id: 2,
        user: "Sarah M.",
        text: "Looking forward to the next service! 🙏",
        timestamp: new Date(Date.now() - 240000),
        isModerator: false
      }
    ];
    setMessages(sampleMessages);

    const sampleEvents = [
      {
        id: 1,
        title: 'Sunday Worship Service',
        date: new Date(Date.now() + 86400000),
        time: '10:00 AM',
        description: 'Join us for worship and teaching',
        speaker: 'Pastor James Wilson'
      }
    ];
    setUpcomingEvents(sampleEvents);

    // Simulate being admin for demo
    setIsAdmin(true);
  }, []);

  const formatViewerCount = (count) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className={styles.liveStream}>
      <div className={styles.container}>
        <header className={styles.mainHeader}>
          <div className={styles.headerContent}>
            <div className={styles.logoSection}>
              <div className={styles.logo}>
                <Church size={32} />
              </div>
              <div>
                <h1 className={styles.title}>Jesus Christ Is Lord Online Church</h1>
                <p className={styles.subtitle}>Live Streaming Ministry</p>
              </div>
            </div>
            
            <div className={styles.liveStatus}>
              <div className={`${styles.statusIndicator} ${isLive ? styles.live : styles.offline}`}>
                <span className={styles.pulseDot}></span>
                {isLive ? 'LIVE NOW' : 'OFFLINE'}
              </div>
              <div className={styles.viewerCount}>
                <Users size={16} />
                <span>{formatViewerCount(viewers)} watching</span>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.contentGrid}>
          <main className={styles.mainContent}>
            <section className={styles.videoSection}>
              <div className={styles.videoContainer}>
                {isLive ? (
                  <div className={styles.liveVideo}>
                    <div className={styles.videoPlayer}>
                      <div className={styles.videoPlaceholder}>
                        <div className={styles.liveOverlay}>
                          <div className={styles.liveBadge}>
                            <span className={styles.pulse}></span>
                            LIVE
                          </div>
                        </div>
                        <div className={styles.videoContent}>
                          <div className={styles.churchSymbol}>
                            <Church size={64} />
                          </div>
                          <h3>Jesus Christ Is Lord Online Church Live</h3>
                          <p>Sunday Worship Service</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.offlineState}>
                    <div className={styles.offlineIcon}>
                      <Church size={80} />
                    </div>
                    <h2>We're Currently Offline</h2>
                    <p>Our live stream will begin at the scheduled service times</p>
                    
                    {upcomingEvents[0] && (
                      <div className={styles.nextService}>
                        <Calendar size={20} />
                        <div>
                          <strong>Next Service:</strong>
                          <div>{upcomingEvents[0].title}</div>
                          <div>
                            {new Date(upcomingEvents[0].date).toLocaleDateString()} at {upcomingEvents[0].time}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Add the rest of your JSX here */}
          </main>
        </div>
      </div>
    </div>
  );
};

export default LiveStream;