// src/services/chatService.js
import { 
  db
  
} from './firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
  setDoc
} from 'firebase/firestore';

class ChatService {
  constructor() {
    this.chatRef = collection(db, 'live_chat');
    this.messagesRef = collection(db, 'messages');
    this.usersRef = collection(db, 'users');
    this.unsubscribe = null;
    this.messageListeners = new Set();
  }

  // Send a message
  async sendMessage(messageData) {
    try {
      const message = {
        ...messageData,
        createdAt: timestamp(),
        likes: 0,
        likedBy: [],
        isPinned: false,
        isDeleted: false
      };

      const docRef = await addDoc(this.messagesRef, message);
      
      // Also add to live chat collection for real-time updates
      await addDoc(this.chatRef, {
        ...message,
        id: docRef.id
      });

      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Get real-time messages
  subscribeToMessages(callback) {
    const q = query(
      this.messagesRef,
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(messages);
    });

    return () => {
      if (this.unsubscribe) {
        this.unsubscribe();
      }
    };
  }

  // Like a message
  async likeMessage(messageId, userId) {
    try {
      const messageRef = doc(db, 'messages', messageId);
      const messageDoc = await getDoc(messageRef);
      
      if (!messageDoc.exists()) {
        throw new Error('Message not found');
      }

      const messageData = messageDoc.data();
      const hasLiked = messageData.likedBy?.includes(userId);

      if (hasLiked) {
        // Unlike
        await updateDoc(messageRef, {
          likes: (messageData.likes || 0) - 1,
          likedBy: arrayRemove(userId)
        });
      } else {
        // Like
        await updateDoc(messageRef, {
          likes: (messageData.likes || 0) + 1,
          likedBy: arrayUnion(userId)
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error liking message:', error);
      throw error;
    }
  }

  // Pin/unpin message (moderator only)
  async togglePinMessage(messageId, isPinned) {
    try {
      const messageRef = doc(db, 'messages', messageId);
      await updateDoc(messageRef, { isPinned });
      return { success: true };
    } catch (error) {
      console.error('Error pinning message:', error);
      throw error;
    }
  }

  // Delete message (moderator only)
  async deleteMessage(messageId) {
    try {
      const messageRef = doc(db, 'messages', messageId);
      await updateDoc(messageRef, { isDeleted: true });
      return { success: true };
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  // Report message
  async reportMessage(messageId, userId, reason) {
    try {
      const reportRef = collection(db, 'reports');
      await addDoc(reportRef, {
        messageId,
        reporterId: userId,
        reason,
        createdAt: timestamp(),
        status: 'pending'
      });
      return { success: true };
    } catch (error) {
      console.error('Error reporting message:', error);
      throw error;
    }
  }

  // Get user info
  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() };
      } else {
        // Create default profile
        const defaultProfile = {
          role: 'viewer',
          joinDate: timestamp(),
          messageCount: 0
        };
        await setDoc(userRef, defaultProfile);
        return { id: userId, ...defaultProfile };
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(userId, updates) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, updates);
      return { success: true };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Get online users
  async getOnlineUsers() {
    try {
      const onlineRef = collection(db, 'online_users');
      // You would implement presence system here
      return [];
    } catch (error) {
      console.error('Error getting online users:', error);
      return [];
    }
  }

  // Clean up
  cleanup() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    this.messageListeners.clear();
  }
}

export const chatService = new ChatService();