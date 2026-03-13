// src/pages/LiveStream/components/AdminControls.jsx (Final Working Version)
import React, { useState } from 'react';
import { Play, Square, Settings, Mic, Users, Video, Copy } from 'lucide-react';
import styles from '../LiveStream.module.css';

const AdminControls = ({ 
  isLive, 
  onStartStream, 
  onStopStream,
  streamTitle,
  onTitleChange,
  streamDescription,
  onDescriptionChange
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [streamKey, setStreamKey] = useState('platform-faith-' + Date.now());

  const handleStart = () => {
    if (!streamTitle.trim()) {
      alert('Please enter a stream title');
      return;
    }
    onStartStream();
  };

  const handleStop = () => {
    if (window.confirm('Are you sure you want to end the stream?')) {
      onStopStream();
    }
  };

  const copyStreamKey = () => {
    navigator.clipboard.writeText(streamKey);
    alert('Stream key copied to clipboard!');
  };

  return (
    <div className={styles.adminControls}>
      <div className={styles.adminHeader}>
        <div className={styles.iconWrapper}>
          <Video size={20} />
        </div>
        <h3>Stream Control Panel</h3>
        <button 
          className={styles.settingsButton}
          onClick={() => setShowSettings(!showSettings)}
        >
          <Settings size={18} />
        </button>
      </div>

      {!isLive ? (
        <div className={styles.startStreamSection}>
          <div className={styles.streamSetup}>
            <div className={styles.setupGroup}>
              <label>Stream Title</label>
              <input
                type="text"
                value={streamTitle}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="Enter stream title"
                className={styles.setupInput}
              />
            </div>
            <div className={styles.setupGroup}>
              <label>Stream Description</label>
              <textarea
                value={streamDescription}
                onChange={(e) => onDescriptionChange(e.target.value)}
                placeholder="Enter stream description"
                className={styles.setupTextarea}
                rows="3"
              />
            </div>
          </div>

          <div className={styles.startActions}>
            <button className={styles.startButton} onClick={handleStart}>
              <Play size={18} />
              Go Live
            </button>
            
            {showSettings && (
              <div className={styles.streamSettings}>
                <div className={styles.settingItem}>
                  <label>Stream Key</label>
                  <div className={styles.streamKey}>
                    <code>{streamKey}</code>
                    <button onClick={copyStreamKey}>
                      <Copy size={14} /> Copy
                    </button>
                  </div>
                </div>
                <div className={styles.settingItem}>
                  <label>RTMP Server</label>
                  <code>rtmp://live.platformoffaith.com/live</code>
                </div>
                <div className={styles.settingItem}>
                  <label>Recommended Settings</label>
                  <ul className={styles.settingsList}>
                    <li>Resolution: 1080p (1920x1080)</li>
                    <li>Bitrate: 6000 kbps</li>
                    <li>Framerate: 30 fps</li>
                    <li>Audio: 128 kbps, 48 kHz</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.liveControls}>
          <div className={styles.liveStatusInfo}>
            <div className={styles.statusItem}>
              <Video size={16} />
              <span>Status: <strong className={styles.liveText}>LIVE</strong></span>
            </div>
            <div className={styles.statusItem}>
              <Users size={16} />
              <span>Stream Key: {streamKey}</span>
            </div>
          </div>
          
          <div className={styles.controlActions}>
            <button className={styles.stopButton} onClick={handleStop}>
              <Square size={18} />
              End Stream
            </button>
            
            <div className={styles.quickControls}>
              <button className={styles.quickButton}>
                <Mic size={16} />
                Mute
              </button>
              <button className={styles.quickButton}>
                <Settings size={16} />
                Settings
              </button>
            </div>
          </div>

          <div className={styles.streamTips}>
            <p>💡 <strong>Streaming Tips:</strong></p>
            <ul>
              <li>Keep camera stable and well-lit</li>
              <li>Monitor chat for viewer questions</li>
              <li>Check audio levels periodically</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminControls;