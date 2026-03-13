// src/services/socketService.js
class SocketService {
  constructor() {
    this.listeners = new Map();
    this.isConnected = false;
    this.isInitialized = false;
  }

  connect() {
    if (this.isConnected) return;
    
    console.log('✅ Socket service connecting...');
    
    // Simulate connection
    setTimeout(() => {
      this.isConnected = true;
      this.isInitialized = true;
      this.notifyListeners('connect', true);
      console.log('✅ Socket service connected');
      
      // Simulate initial data
      setTimeout(() => {
        this.notifyListeners('streamState', {
          isLive: false,
          data: null,
          viewers: 0
        });
      }, 500);
    }, 1000);
  }

  disconnect() {
    this.isConnected = false;
    this.isInitialized = false;
    this.notifyListeners('disconnect', true);
    console.log('❌ Socket service disconnected');
  }

  emit(event, data) {
    console.log(`📤 Emitting ${event}:`, data);
    
    // Simulate server response for certain events
    if (event === 'chatMessage') {
      setTimeout(() => {
        this.notifyListeners('chatMessage', {
          ...data,
          id: Date.now().toString(),
          timestamp: new Date().toISOString()
        });
      }, 200);
    }
    
    if (event === 'like') {
      setTimeout(() => {
        this.notifyListeners('streamStats', { likes: 1 });
      }, 200);
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  notifyListeners(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in listener for ${event}:`, error);
        }
      });
    }
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

export const socketService = new SocketService();