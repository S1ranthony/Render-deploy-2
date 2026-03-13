// src/contexts/MediaContext.jsx
import React, { createContext, useState, useContext } from 'react';
import { db, storage } from '../services/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const MediaContext = createContext();

export function useMedia() {
  return useContext(MediaContext);
}

export function MediaProvider({ children }) {
  const [media, setMedia] = useState([]);
  const [devotions, setDevotions] = useState([]);
  const [sermons, setSermons] = useState([]);

  const uploadMedia = async (file, type, metadata) => {
    try {
      const storageRef = ref(storage, `${type}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      const mediaDoc = {
        ...metadata,
        url: downloadURL,
        type,
        createdAt: new Date(),
        views: 0,
        likes: 0
      };

      await addDoc(collection(db, 'media'), mediaDoc);
      return mediaDoc;
    } catch (error) {
      throw error;
    }
  };

  const addDevotion = async (devotionData) => {
    try {
      const docRef = await addDoc(collection(db, 'devotions'), {
        ...devotionData,
        createdAt: new Date(),
        likes: 0,
        comments: []
      });
      return docRef.id;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    media,
    devotions,
    sermons,
    uploadMedia,
    addDevotion
  };

  return (
    <MediaContext.Provider value={value}>
      {children}
    </MediaContext.Provider>
  );
}