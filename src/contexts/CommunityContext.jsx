// src/contexts/CommunityContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const CommunityContext = createContext();

export function useCommunity() {
  return useContext(CommunityContext);
}

export function CommunityProvider({ children }) {
  const [prayerRequests, setPrayerRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [messages, setMessages] = useState([]);

  // Real-time prayer requests
  useEffect(() => {
    const q = query(collection(db, 'prayerRequests'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPrayerRequests(requests);
    });

    return unsubscribe;
  }, []);

  // Real-time events
  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEvents(eventsData);
    });

    return unsubscribe;
  }, []);

  const addPrayerRequest = async (requestData) => {
    try {
      await addDoc(collection(db, 'prayerRequests'), {
        ...requestData,
        createdAt: new Date(),
        prayers: 0,
        isAnonymous: requestData.isAnonymous || false,
        status: 'active'
      });
    } catch (error) {
      throw error;
    }
  };

  const addEvent = async (eventData) => {
    try {
      await addDoc(collection(db, 'events'), {
        ...eventData,
        createdAt: new Date(),
        attendees: []
      });
    } catch (error) {
      throw error;
    }
  };

  const prayForRequest = async (requestId, userId) => {
    try {
      const requestRef = doc(db, 'prayerRequests', requestId);
      await updateDoc(requestRef, {
        prayers: arrayUnion(userId)
      });
    } catch (error) {
      throw error;
    }
  };

  const value = {
    prayerRequests,
    events,
    messages,
    addPrayerRequest,
    addEvent,
    prayForRequest
  };

  return (
    <CommunityContext.Provider value={value}>
      {children}
    </CommunityContext.Provider>
  );
}