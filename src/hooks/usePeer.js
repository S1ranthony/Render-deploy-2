import { useEffect, useRef, useState } from 'react';

export const usePeer = (initiator, stream, onStream, onSignal) => {
  const peerRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Dynamically import simple-peer only on client side
    import('simple-peer').then((PeerModule) => {
      const Peer = PeerModule.default;
      setIsLoaded(true);
      
      try {
        const peer = new Peer({
          initiator,
          stream: stream || undefined,
          trickle: false,
          config: {
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' },
              { urls: 'stun:stun2.l.google.com:19302' },
              { urls: 'stun:stun3.l.google.com:19302' },
              { urls: 'stun:stun4.l.google.com:19302' },
              {
                urls: 'turn:numb.viagenie.ca',
                credential: 'muazkh',
                username: 'webrtc@live.com'
              }
            ]
          }
        });

        peer.on('signal', (data) => {
          if (onSignal) onSignal(data);
        });

        peer.on('stream', (remoteStream) => {
          if (onStream) onStream(remoteStream);
        });

        peer.on('error', (err) => {
          console.error('Peer error:', err);
          setError(err);
        });

        peerRef.current = peer;
      } catch (err) {
        setError(err);
      }
    });

    return () => {
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, [initiator, stream]);

  return { peer: peerRef.current, isLoaded, error };
};