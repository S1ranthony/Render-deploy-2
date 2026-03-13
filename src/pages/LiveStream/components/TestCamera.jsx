import React, { useRef, useState, useEffect } from 'react';

const TestCamera = () => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [devices, setDevices] = useState([]);

  const testCamera = async () => {
    setStatus('requesting');
    setError('');
    
    try {
      console.log('Requesting camera access...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      console.log('Camera access granted!', stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      setStatus('success');
      
      // List available devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      setDevices(devices);
      
    } catch (err) {
      console.error('Camera error:', err);
      setStatus('error');
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Camera Test</h2>
      
      <button 
        onClick={testCamera}
        style={{
          padding: '10px 20px',
          background: '#8b5cf6',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        Test Camera Access
      </button>
      
      <div style={{ marginBottom: '20px' }}>
        Status: <strong>{status}</strong>
      </div>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '20px' }}>
          Error: {error}
        </div>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          maxWidth: '640px',
          background: '#000',
          borderRadius: '10px'
        }}
      />
      
      {devices.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Available Devices:</h3>
          <ul>
            {devices.map(device => (
              <li key={device.deviceId}>
                {device.kind}: {device.label || 'Unnamed'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TestCamera;