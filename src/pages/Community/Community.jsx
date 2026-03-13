// src/pages/Community/Community.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, MessageCircle, Send, Heart, Share, MoreHorizontal } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Community.module.css';

const Community = () => {
  const { currentUser, userProfile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [activeTab, setActiveTab] = useState('feed');

  useEffect(() => {
    // Mock community posts
    const mockPosts = [
      {
        id: 1,
        user: {
          name: 'Sarah Johnson',
          avatar: '👩',
          role: 'Member'
        },
        content: 'Just wanted to share how blessed I was by today\'s sermon! The message about forgiveness really touched my heart. 🙏',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        likes: 23,
        comments: 5,
        isLiked: false
      },
      {
        id: 2,
        user: {
          name: 'Pastor John Smith',
          avatar: '👨',
          role: 'Pastor'
        },
        content: 'Remember to join us for prayer tonight at 7 PM. Let\'s come together as a community to lift up our needs and praises to God! 💫',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
        likes: 45,
        comments: 12,
        isLiked: true
      },
      {
        id: 3,
        user: {
          name: 'Mike Chen',
          avatar: '👨',
          role: 'Member'
        },
        content: 'Does anyone have recommendations for good Christian books on marriage? Looking to strengthen our relationship with biblical principles. 📚',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        likes: 18,
        comments: 8,
        isLiked: false
      },
      {
        id: 4,
        user: {
          name: 'Maria Garcia',
          avatar: '👩',
          role: 'Volunteer'
        },
        content: 'So grateful for our church family! The support during difficult times has been incredible. God is good! ❤️',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        likes: 67,
        comments: 15,
        isLiked: true
      }
    ];
    setPosts(mockPosts);
  }, []);

  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    const post = {
      id: Date.now(),
      user: {
        name: userProfile?.firstName + ' ' + userProfile?.lastName || 'User',
        avatar: '😊',
        role: userProfile?.role || 'Member'
      },
      content: newPost,
      timestamp: new Date(),
      likes: 0,
      comments: 0,
      isLiked: false
    };

    setPosts([post, ...posts]);
    setNewPost('');
  };

  const handleLike = (postId) => {
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? {
            ...post,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            isLiked: !post.isLiked
          }
        : post
    ));
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return timestamp.toLocaleDateString();
  };

  const tabs = [
    { key: 'feed', label: 'Community Feed', icon: <Users size={18} /> },
    { key: 'groups', label: 'Small Groups', icon: <MessageCircle size={18} /> },
    { key: 'prayer', label: 'Prayer Wall', icon: '🙏' }
  ];

  return (
    <div className={styles.community}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <Users size={32} />
            </div>
            <div>
              <h1 className={styles.title}>Community</h1>
              <p className={styles.subtitle}>
                Connect, share, and grow with fellow believers
              </p>
            </div>
          </div>
          <div className={styles.headerStats}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>1.2K</span>
              <span className={styles.statLabel}>Members</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>247</span>
              <span className={styles.statLabel}>Online</span>
            </div>
          </div>
        </motion.div>

        <div className={styles.communityLayout}>
          {/* Main Content */}
          <div className={styles.mainContent}>
            {/* Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={styles.tabs}
            >
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`${styles.tab} ${
                    activeTab === tab.key ? styles.tabActive : ''
                  }`}
                >
                  <span className={styles.tabIcon}>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </motion.div>

            {/* Create Post */}
            {currentUser && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`card ${styles.createPost}`}
              >
                <div className={styles.postHeader}>
                  <div className={styles.userAvatar}>
                    {userProfile?.firstName?.[0] || 'U'}
                  </div>
                  <form onSubmit={handlePostSubmit} className={styles.postForm}>
                    <textarea
                      value={newPost}
                      onChange={(e) => setNewPost(e.target.value)}
                      placeholder="Share what God is doing in your life..."
                      className={styles.postInput}
                      rows={3}
                    />
                    <div className={styles.postActions}>
                      <button
                        type="submit"
                        disabled={!newPost.trim()}
                        className={styles.postButton}
                      >
                        <Send size={16} />
                        Post
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}

            {/* Posts Feed */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className={styles.postsFeed}
            >
              {posts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`card ${styles.postCard}`}
                >
                  <div className={styles.postHeader}>
                    <div className={styles.userInfo}>
                      <div className={styles.userAvatar}>
                        {post.user.avatar}
                      </div>
                      <div className={styles.userDetails}>
                        <h4 className={styles.userName}>{post.user.name}</h4>
                        <div className={styles.userMeta}>
                          <span className={styles.userRole}>{post.user.role}</span>
                          <span className={styles.postTime}>
                            {formatTime(post.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button className={styles.moreButton}>
                      <MoreHorizontal size={16} />
                    </button>
                  </div>

                  <div className={styles.postContent}>
                    <p>{post.content}</p>
                  </div>

                  <div className={styles.postStats}>
                    <span>{post.likes} likes</span>
                    <span>{post.comments} comments</span>
                  </div>

                  <div className={styles.postActions}>
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`${styles.actionButton} ${
                        post.isLiked ? styles.liked : ''
                      }`}
                    >
                      <Heart size={18} fill={post.isLiked ? 'currentColor' : 'none'} />
                      Like
                    </button>
                    <button className={styles.actionButton}>
                      <MessageCircle size={18} />
                      Comment
                    </button>
                    <button className={styles.actionButton}>
                      <Share size={18} />
                      Share
                    </button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className={styles.sidebar}
          >
            {/* Online Members */}
            <div className={`card ${styles.sidebarCard}`}>
              <h3 className={styles.sidebarTitle}>Online Now</h3>
              <div className={styles.onlineList}>
                {['Sarah J', 'Mike C', 'Pastor John', 'Maria G', 'David L', 'Anna K']
                  .slice(0, 5)
                  .map((name, index) => (
                    <div key={index} className={styles.onlineUser}>
                      <div className={styles.onlineIndicator}></div>
                      <span>{name}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className={`card ${styles.sidebarCard}`}>
              <h3 className={styles.sidebarTitle}>Upcoming Events</h3>
              <div className={styles.eventsList}>
                <div className={styles.eventItem}>
                  <div className={styles.eventDate}>
                    <span className={styles.eventDay}>21</span>
                    <span className={styles.eventMonth}>JAN</span>
                  </div>
                  <div className={styles.eventDetails}>
                    <h4>Sunday Service</h4>
                    <p>10:00 AM • Main Sanctuary</p>
                  </div>
                </div>
                <div className={styles.eventItem}>
                  <div className={styles.eventDate}>
                    <span className={styles.eventDay}>24</span>
                    <span className={styles.eventMonth}>JAN</span>
                  </div>
                  <div className={styles.eventDetails}>
                    <h4>Bible Study</h4>
                    <p>7:00 PM • Fellowship Hall</p>
                  </div>
                </div>
                <div className={styles.eventItem}>
                  <div className={styles.eventDate}>
                    <span className={styles.eventDay}>28</span>
                    <span className={styles.eventMonth}>JAN</span>
                  </div>
                  <div className={styles.eventDetails}>
                    <h4>Youth Night</h4>
                    <p>6:30 PM • Youth Center</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Community Guidelines */}
            <div className={`card ${styles.sidebarCard}`}>
              <h3 className={styles.sidebarTitle}>Community Guidelines</h3>
              <div className={styles.guidelines}>
                <div className={styles.guideline}>
                  <span>❤️</span>
                  <p>Be kind and respectful</p>
                </div>
                <div className={styles.guideline}>
                  <span>🙏</span>
                  <p>Share encouragement</p>
                </div>
                <div className={styles.guideline}>
                  <span>🤝</span>
                  <p>Support one another</p>
                </div>
                <div className={styles.guideline}>
                  <span>📖</span>
                  <p>Keep conversations uplifting</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Community;