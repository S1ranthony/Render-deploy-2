import { db } from './config';
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  writeBatch
} from 'firebase/firestore';

// ============= STREAM SERVICES =============

// Create a new stream in Firestore
export const createStreamInFirestore = async (streamData) => {
  try {
    const streamsCollection = collection(db, 'streams');
    const docRef = await addDoc(streamsCollection, {
      ...streamData,
      createdAt: serverTimestamp(),
      viewerCount: 0,
      likeCount: 0,
      isActive: true,
      endedAt: null
    });
    console.log('✅ Stream created in Firestore with ID:', docRef.id);
    return { id: docRef.id, ...streamData };
  } catch (error) {
    console.error('❌ Error creating stream in Firestore:', error);
    throw error;
  }
};

// Get stream by ID
export const getStreamById = async (streamId) => {
  try {
    const streamDoc = await getDoc(doc(db, 'streams', streamId));
    if (streamDoc.exists()) {
      return { id: streamDoc.id, ...streamDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting stream:', error);
    throw error;
  }
};

// Update stream
export const updateStream = async (streamId, updates) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    console.log('✅ Stream updated:', streamId);
  } catch (error) {
    console.error('❌ Error updating stream:', error);
    throw error;
  }
};

// End a stream
export const endStreamInFirestore = async (streamId) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      isActive: false,
      endedAt: serverTimestamp()
    });
    console.log('✅ Stream ended in Firestore:', streamId);
  } catch (error) {
    console.error('❌ Error ending stream in Firestore:', error);
    throw error;
  }
};

// Get active streams
export const getActiveStreams = async () => {
  try {
    const q = query(
      collection(db, 'streams'),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('❌ Error getting active streams:', error);
    throw error;
  }
};

// ============= CHAT MESSAGES SERVICES =============

// Send a chat message
export const sendChatMessage = async (streamId, messageData) => {
  try {
    const messagesCollection = collection(db, 'streams', streamId, 'messages');
    const docRef = await addDoc(messagesCollection, {
      ...messageData,
      timestamp: serverTimestamp()
    });
    console.log('✅ Message sent to Firestore:', docRef.id);
    return { id: docRef.id, ...messageData };
  } catch (error) {
    console.error('❌ Error sending message to Firestore:', error);
    throw error;
  }
};

// Get chat messages for a stream
export const getStreamMessages = async (streamId, messageLimit = 100) => {
  try {
    const q = query(
      collection(db, 'streams', streamId, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(messageLimit)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('❌ Error getting messages:', error);
    throw error;
  }
};

// Subscribe to real-time chat messages
export const subscribeToMessages = (streamId, callback, errorCallback) => {
  const q = query(
    collection(db, 'streams', streamId, 'messages'),
    orderBy('timestamp', 'asc'),
    limit(100)
  );
  
  return onSnapshot(q, 
    (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(messages);
    },
    (error) => {
      console.error('❌ Error in message subscription:', error);
      if (errorCallback) errorCallback(error);
    }
  );
};

// ============= VIEWER SERVICES =============

// Add a viewer to stream
export const addViewerToStream = async (streamId, viewerData) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      viewers: arrayUnion(viewerData),
      viewerCount: increment(1)
    });
    console.log('✅ Viewer added to stream:', viewerData.userId);
  } catch (error) {
    console.error('❌ Error adding viewer:', error);
    throw error;
  }
};

// Remove a viewer from stream
export const removeViewerFromStream = async (streamId, viewerData) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      viewers: arrayRemove(viewerData),
      viewerCount: increment(-1)
    });
    console.log('✅ Viewer removed from stream:', viewerData.userId);
  } catch (error) {
    console.error('❌ Error removing viewer:', error);
    throw error;
  }
};

// ============= USER SERVICES =============

// Create or update user profile
export const upsertUserProfile = async (userId, userData) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...userData,
      lastSeen: serverTimestamp()
    });
    console.log('✅ User profile updated:', userId);
  } catch (error) {
    // If document doesn't exist, create it
    if (error.code === 'not-found') {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userData,
        createdAt: serverTimestamp(),
        lastSeen: serverTimestamp()
      });
      console.log('✅ User profile created:', userId);
    } else {
      console.error('❌ Error updating user profile:', error);
      throw error;
    }
  }
};

// Get user profile
export const getUserProfile = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting user profile:', error);
    throw error;
  }
};

// ============= LIKE SERVICES =============

// Like a stream
export const likeStream = async (streamId, userId) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      likes: arrayUnion(userId),
      likeCount: increment(1)
    });
    console.log('✅ Stream liked by:', userId);
  } catch (error) {
    console.error('❌ Error liking stream:', error);
    throw error;
  }
};

// Unlike a stream
export const unlikeStream = async (streamId, userId) => {
  try {
    const streamRef = doc(db, 'streams', streamId);
    await updateDoc(streamRef, {
      likes: arrayRemove(userId),
      likeCount: increment(-1)
    });
    console.log('✅ Stream unliked by:', userId);
  } catch (error) {
    console.error('❌ Error unliking stream:', error);
    throw error;
  }
};

// ============= BATCH OPERATIONS =============

// End stream and archive messages in batch
export const endStreamAndArchive = async (streamId) => {
  const batch = writeBatch(db);
  
  try {
    // Update stream status
    const streamRef = doc(db, 'streams', streamId);
    batch.update(streamRef, {
      isActive: false,
      endedAt: serverTimestamp()
    });
    
    // You could also move messages to an archive collection
    // or mark them as archived
    
    await batch.commit();
    console.log('✅ Stream archived successfully');
  } catch (error) {
    console.error('❌ Error archiving stream:', error);
    throw error;
  }
};