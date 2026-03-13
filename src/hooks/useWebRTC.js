import { useRef, useCallback } from 'react';

export const useWebRTC = (localStream, onRemoteStream, isHost) => {
  const peerConnectionRef = useRef(null);
  const configuration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' },
    ]
  };

  const createPeerConnection = useCallback(() => {
    if (!localStream) {
      console.error('No local stream available');
      return null;
    }

    try {
      const pc = new RTCPeerConnection(configuration);
      
      // Add local stream tracks to peer connection
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
        console.log(`Added ${track.kind} track to peer connection`);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        console.log('Received remote track:', event.track.kind);
        if (event.streams && event.streams[0]) {
          console.log('Remote stream received');
          onRemoteStream(event.streams[0]);
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          console.log('Generated ICE candidate');
          return event.candidate;
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', pc.iceConnectionState);
      };

      pc.onconnectionstatechange = () => {
        console.log('Connection state:', pc.connectionState);
      };

      pc.onnegotiationneeded = () => {
        console.log('Negotiation needed');
      };

      peerConnectionRef.current = pc;
      return pc;
    } catch (error) {
      console.error('Error creating peer connection:', error);
      return null;
    }
  }, [localStream, onRemoteStream]);

  const createOffer = useCallback(async () => {
    try {
      const pc = peerConnectionRef.current || createPeerConnection();
      if (!pc) throw new Error('Failed to create peer connection');

      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      
      await pc.setLocalDescription(offer);
      console.log('Created offer:', offer);
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      throw error;
    }
  }, [createPeerConnection]);

  const createAnswer = useCallback(async (offer) => {
    try {
      const pc = peerConnectionRef.current || createPeerConnection();
      if (!pc) throw new Error('Failed to create peer connection');

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      console.log('Created answer:', answer);
      return answer;
    } catch (error) {
      console.error('Error creating answer:', error);
      throw error;
    }
  }, [createPeerConnection]);

  const setRemoteAnswer = useCallback(async (answer) => {
    try {
      if (!peerConnectionRef.current) {
        throw new Error('No peer connection');
      }
      await peerConnectionRef.current.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
      console.log('Set remote description successfully');
    } catch (error) {
      console.error('Error setting remote answer:', error);
      throw error;
    }
  }, []);

  const addIceCandidate = useCallback(async (candidate) => {
    try {
      if (!peerConnectionRef.current) {
        console.warn('No peer connection for ICE candidate');
        return;
      }
      await peerConnectionRef.current.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
      console.log('Added ICE candidate');
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
    }
  }, []);

  const closeConnection = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
      console.log('Peer connection closed');
    }
  }, []);

  return {
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    closeConnection,
    peerConnection: peerConnectionRef.current
  };
};