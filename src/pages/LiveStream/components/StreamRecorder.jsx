// src/pages/LiveStream/components/StreamRecorder.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Video, Mic, Square, Play, AlertCircle } from 'lucide-react';
import styles from '../LiveStream.module.css';

const StreamRecorder = ({ onRecordingChange, isLive }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [videoDevices, setVideoDevices] = useState([]);
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState('');
  const [selectedAudio, setSelectedAudio] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    // Check for media devices on component mount
    checkMediaDevices();
    
    return () => {
      // Cleanup on unmount
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const checkMediaDevices = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Media devices API not supported in this browser');
        return;
      }

      // Get media devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      const audioDevices = devices.filter(device => device.kind === 'audioinput');
      
      setVideoDevices(videoDevices);
      setAudioDevices(audioDevices);
      
      // Select first available devices
      if (videoDevices.length > 0) {
        setSelectedVideo(videoDevices[0].deviceId);
      }
      if (audioDevices.length > 0) {
        setSelectedAudio(audioDevices[0].deviceId);
      }

      // Request camera and microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true
      });
      
      setHasPermission(true);
      mediaStreamRef.current = stream;
      
      // Create video preview
      const videoPreview = document.getElementById('videoPreview');
      if (videoPreview) {
        videoPreview.srcObject = stream;
      }
      
    } catch (err) {
      console.error('Error accessing media devices:', err);
      setError('Unable to access camera or microphone. Please check permissions.');
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      
      let stream;
      if (!mediaStreamRef.current) {
        // Get new media stream with selected devices
        const constraints = {
          video: selectedVideo ? { deviceId: { exact: selectedVideo } } : true,
          audio: selectedAudio ? { deviceId: { exact: selectedAudio } } : true
        };
        
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        mediaStreamRef.current = stream;
        
        // Update video preview
        const videoPreview = document.getElementById('videoPreview');
        if (videoPreview) {
          videoPreview.srcObject = stream;
        }
      } else {
        stream = mediaStreamRef.current;
      }

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 2500000 // 2.5 Mbps
      });

      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      // Handle data available
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      // Handle recording stop
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        // Here you would typically upload to server
        console.log('Recording saved:', blob);
      };

      // Start recording
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      
      // Notify parent component
      onRecordingChange(true, stream);

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to start recording: ' + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Notify parent component
      onRecordingChange(false);
      
      // Stop all tracks
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleDeviceChange = async (type, deviceId) => {
    try {
      if (type === 'video') {
        setSelectedVideo(deviceId);
      } else {
        setSelectedAudio(deviceId);
      }

      // If currently recording, restart with new device
      if (isRecording) {
        stopRecording();
        
        // Small delay before restarting
        setTimeout(() => {
          startRecording();
        }, 500);
      }
    } catch (err) {
      setError('Failed to switch device: ' + err.message);
    }
  };

  return (
    <div className={styles.streamRecorder}>
      <div className={styles.recorderHeader}>
        <h3>Live Stream Recorder</h3>
        <div className={styles.recorderStatus}>
          <div className={`${styles.statusDot} ${isRecording ? styles.recording : styles.idle}`}></div>
          <span>{isRecording ? 'Recording & Streaming' : 'Ready to Stream'}</span>
        </div>
      </div>

      {/* Video Preview */}
      <div className={styles.videoPreviewContainer}>
        <video
          id="videoPreview"
          className={styles.videoPreview}
          autoPlay
          muted
          playsInline
        />
        {!hasPermission && !error && (
          <div className={styles.permissionPrompt}>
            <p>Camera access required for streaming</p>
            <button onClick={checkMediaDevices} className={styles.grantButton}>
              Grant Permission
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={16} />
          <p>{error}</p>
        </div>
      )}

      {/* Device Selection */}
      <div className={styles.deviceSelection}>
        <div className={styles.deviceGroup}>
          <label>
            <Video size={14} />
            Camera
          </label>
          <select
            value={selectedVideo}
            onChange={(e) => handleDeviceChange('video', e.target.value)}
            disabled={isRecording}
            className={styles.deviceSelect}
          >
            {videoDevices.map(device => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `Camera ${videoDevices.indexOf(device) + 1}`}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.deviceGroup}>
          <label>
            <Mic size={14} />
            Microphone
          </label>
          <select
            value={selectedAudio}
            onChange={(e) => handleDeviceChange('audio', e.target.value)}
            disabled={isRecording}
            className={styles.deviceSelect}
          >
            {audioDevices.map(device => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `Microphone ${audioDevices.indexOf(device) + 1}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recording Controls */}
      <div className={styles.recordingControls}>
        <button
          onClick={toggleRecording}
          className={`${styles.recordButton} ${isRecording ? styles.stop : styles.start}`}
          disabled={!hasPermission && !error}
        >
          {isRecording ? (
            <>
              <Square size={18} />
              Stop Recording & Streaming
            </>
          ) : (
            <>
              <Play size={18} />
              Start Recording & Go Live
            </>
          )}
        </button>

        <div className={styles.recordingInfo}>
          {isRecording && (
            <div className={styles.liveIndicator}>
              <span className={styles.pulse}></span>
              LIVE STREAMING
            </div>
          )}
          <p className={styles.recordingHint}>
            {isRecording 
              ? 'Recording is active. Stream is live to viewers.' 
              : 'Click start to begin recording and live streaming automatically.'
            }
          </p>
        </div>
      </div>

      {/* Quick Tips */}
      <div className={styles.quickTips}>
        <h4>📝 Quick Tips:</h4>
        <ul>
          <li>Ensure good lighting and stable camera position</li>
          <li>Check audio levels before starting</li>
          <li>Share screen for presentations (Chrome/Firefox)</li>
          <li>Stop recording when finished to end the live stream</li>
        </ul>
      </div>
    </div>
  );
};

export default StreamRecorder;