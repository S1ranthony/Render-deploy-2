// src/pages/LiveStream/components/ChatPanel.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { chatService } from '../../../services/chatService';
import { 
  MessageCircle, Send, User, Shield, ThumbsUp, 
  Pin, Flag, MoreVertical, Smile, Image as ImageIcon,
  VolumeX
} from 'lucide-react';
import styles from '../LiveStream.module.css';

const ChatPanel = ({ 
  messages, 
  onSendMessage, 
  isLive,
  currentUser,
  userProfile 
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [userName, setUserName] = useState(currentUser?.displayName || 'Guest');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const messagesEndRef = useRef(null);

  const emojis = ['😊', '🙏', '❤️', '🔥', '🎉', '👏', '🤔', '😢', '😍', '💯'];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    onSendMessage(newMessage, userName);
    setNewMessage('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleLikeMessage = async (messageId) => {
    if (!currentUser) {
      alert('Please sign in to like messages');
      return;
    }

    try {
      await chatService.likeMessage(messageId, currentUser.uid);
    } catch (error) {
      console.error('Error liking message:', error);
    }
  };

  const handlePinMessage = async (messageId, isPinned) => {
    if (!userProfile?.isModerator) {
      alert('Only moderators can pin messages');
      return;
    }

    try {
      await chatService.togglePinMessage(messageId, !isPinned);
    } catch (error) {
      console.error('Error pinning message:', error);
    }
  };

  const handleReportMessage = async (messageId) => {
    if (!currentUser) {
      alert('Please sign in to report messages');
      return;
    }

    const reason = prompt('Please enter the reason for reporting this message:');
    if (!reason) return;

    try {
      await chatService.reportMessage(messageId, currentUser.uid, reason);
      alert('Message reported. Thank you!');
    } catch (error) {
      console.error('Error reporting message:', error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!userProfile?.isModerator) {
      alert('Only moderators can delete messages');
      return;
    }

    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await chatService.deleteMessage(messageId);
      } catch (error) {
        console.error('Error deleting message:', error);
      }
    }
  };

  const addEmoji = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const formatTime = (date) => {
    if (!date) return 'Just now';
    const timestamp = date.toDate ? date.toDate() : new Date(date);
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={styles.chatPanel}>
      <div className={styles.chatHeader}>
        <MessageCircle size={20} />
        <h3>Live Chat</h3>
        <span className={styles.onlineCount}>
          {messages.length} messages
        </span>
        {!isLive && (
          <div className={styles.chatDisabled}>
            <VolumeX size={14} />
            <span>Chat paused while offline</span>
          </div>
        )}
      </div>

      <div className={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div className={styles.noMessages}>
            <p>No messages yet. Be the first to chat!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div 
              key={message.id} 
              className={`${styles.message} ${message.isModerator ? styles.moderator : ''} ${message.isPinned ? styles.pinned : ''}`}
              onMouseEnter={() => setSelectedMessage(message.id)}
              onMouseLeave={() => setSelectedMessage(null)}
            >
              {message.isPinned && (
                <div className={styles.pinnedBadge}>
                  <Pin size={12} />
                  <span>Pinned</span>
                </div>
              )}

              <div className={styles.messageHeader}>
                <div className={styles.messageUser}>
                  {message.isModerator && <Shield size={12} />}
                  <span className={styles.userName}>
                    {message.userName}
                  </span>
                  {message.isModerator && (
                    <span className={styles.moderatorBadge}>MOD</span>
                  )}
                  {message.isPrayer && (
                    <span className={styles.prayerBadge}>🙏</span>
                  )}
                </div>
                <span className={styles.messageTime}>
                  {formatTime(message.createdAt)}
                </span>
              </div>

              <div className={styles.messageText}>{message.text}</div>

              <div className={styles.messageActions}>
                <button 
                  className={styles.likeButton}
                  onClick={() => handleLikeMessage(message.id)}
                  title="Like"
                >
                  <ThumbsUp size={14} />
                  <span>{message.likes || 0}</span>
                </button>

                {selectedMessage === message.id && (
                  <div className={styles.messageMenu}>
                    {userProfile?.isModerator && (
                      <button 
                        onClick={() => handlePinMessage(message.id, message.isPinned)}
                        className={styles.menuItem}
                      >
                        <Pin size={12} />
                        {message.isPinned ? 'Unpin' : 'Pin'}
                      </button>
                    )}
                    
                    <button 
                      onClick={() => handleReportMessage(message.id)}
                      className={styles.menuItem}
                    >
                      <Flag size={12} />
                      Report
                    </button>

                    {userProfile?.isModerator && (
                      <button 
                        onClick={() => handleDeleteMessage(message.id)}
                        className={`${styles.menuItem} ${styles.deleteItem}`}
                      >
                        <MoreVertical size={12} />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className={styles.chatForm}>
        <div className={styles.messageInput}>
          <div className={styles.inputControls}>
            <button 
              type="button"
              className={styles.controlButton}
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile size={18} />
            </button>
            
            <button 
              type="button"
              className={styles.controlButton}
              onClick={() => setShowImageUpload(!showImageUpload)}
            >
              <ImageIcon size={18} />
            </button>
          </div>

          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isLive ? 
              (currentUser ? "Type your message..." : "Sign in to chat") : 
              "Chat is offline"
            }
            className={styles.chatInput}
            rows="2"
            disabled={!isLive || !currentUser}
          />

          <button 
            type="submit" 
            className={styles.sendButton}
            disabled={!newMessage.trim() || !isLive || !currentUser}
            title={!currentUser ? "Sign in to chat" : "Send message"}
          >
            <Send size={18} />
          </button>
        </div>

        {showEmojiPicker && (
          <div className={styles.emojiPicker}>
            {emojis.map((emoji, index) => (
              <button
                key={index}
                type="button"
                className={styles.emojiButton}
                onClick={() => addEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className={styles.chatTips}>
          <small>
            Press Enter to send • Shift+Enter for new line • 
            {!currentUser && ' Sign in to participate'}
          </small>
        </div>
      </form>
    </div>
  );
};

export default ChatPanel;