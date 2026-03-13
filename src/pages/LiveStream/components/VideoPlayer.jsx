// src/pages/LiveStream/components/VideoPlayer.jsx
import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, AlertCircle } from 'lucide-react';
import styles from '../LiveStream.module.css';

const VideoPlayer = ({ isLive, streamUrl, streamTitle }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (streamUrl && isLive) {
      video.src = streamUrl;
      video.load();
      
      video.play().catch(err => {
        console.log('Autoplay prevented:', err);
        setError('Click play to start the stream');
      });
    } else {
      video.src = '';
    }

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = (e) => {
      console.error('Video error:', e);
      setError('Failed to load video stream');
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('error', handleError);
    };
  }, [streamUrl, isLive]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(err => {
        setError('Failed to play: ' + err.message);
      });
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    
    const video = videoRef.current;
    if (video) {
      video.volume = newVolume;
      video.muted = newVolume === 0;
      setIsMuted(newVolume === 0);
    }
  };

  const toggleFullscreen = () => {
    const videoContainer = videoRef.current?.parentElement;
    if (!videoContainer) return;

    if (!document.fullscreenElement) {
      videoContainer.requestFullscreen().catch(err => {
        console.log('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  if (!isLive) {
    return (
      <div className={styles.offlinePlayer}>
        <div className={styles.offlineContent}>
          <div className={styles.offlineIcon}>
            <AlertCircle size={64} />
          </div>
          <h2>Stream is Offline</h2>
          <p>Click "Start Recording" to begin the live stream</p>
          <div className={styles.offlineTips}>
            <p>The stream will automatically start when you begin recording</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.videoPlayer}>
      <div className={styles.videoContainer}>
        <video
          ref={videoRef}
          className={styles.videoElement}
          controls={false}
          playsInline
          poster="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
        />
        
        {error && (
          <div className={styles.videoError}>
            <AlertCircle size={24} />
            <p>{error}</p>
            <button onClick={togglePlay} className={styles.retryButton}>
              Try Again
            </button>
          </div>
        )}

        {/* Live Badge */}
        <div className={styles.liveBadge}>
          <span className={styles.livePulse}></span>
          LIVE
        </div>

        {/* Video Controls */}
        <div className={styles.videoControls}>
          <button onClick={togglePlay} className={styles.controlButton}>
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          
          <button onClick={toggleMute} className={styles.controlButton}>
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            className={styles.volumeSlider}
          />
          
          <button onClick={toggleFullscreen} className={styles.controlButton}>
            <Maximize2 size={20} />
          </button>
        </div>

        {/* Stream Title Overlay */}
        <div className={styles.streamTitleOverlay}>
          <h3>{streamTitle}</h3>
          <p>Jesus Christ Is Lord Online Church Live Stream</p>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;