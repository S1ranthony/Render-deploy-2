// src/pages/Prayer/Prayer.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Plus, Users, Clock, MessageCircle, 
  Filter, Search, Share, Bookmark, CheckCircle,
  Shield, TrendingUp, Eye, EyeOff, Send
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCommunity } from '../../contexts/CommunityContext';
import styles from './Prayer.module.css';

const Prayer = () => {
  const { currentUser, userRole } = useAuth();
  const { prayerRequests, addPrayerRequest, prayForRequest, updatePrayerRequestStatus } = useCommunity();
  
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [prayedRequests, setPrayedRequests] = useState(new Set());
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isAnonymous: false,
    category: 'general',
    privacy: 'public' // public, church-only, or private
  });

  const categories = [
    { value: 'all', label: 'All Categories', emoji: '📋', color: '#6b7280' },
    { value: 'general', label: 'General', emoji: '🙏', color: '#3b82f6' },
    { value: 'healing', label: 'Healing', emoji: '❤️', color: '#ef4444' },
    { value: 'guidance', label: 'Guidance', emoji: '🧭', color: '#8b5cf6' },
    { value: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦', color: '#10b981' },
    { value: 'financial', label: 'Financial', emoji: '💰', color: '#f59e0b' },
    { value: 'spiritual', label: 'Spiritual Growth', emoji: '✝️', color: '#6366f1' },
    { value: 'thanksgiving', label: 'Thanksgiving', emoji: '🎉', color: '#ec4899' }
  ];

  const privacyOptions = [
    { value: 'public', label: 'Public (Everyone can see)', icon: Eye },
    { value: 'church-only', label: 'Church Members Only', icon: Users },
    { value: 'private', label: 'Private (Admin Only)', icon: Shield }
  ];

  // Filter prayer requests
  useEffect(() => {
    let filtered = [...prayerRequests];
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(request => request.category === selectedCategory);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(request => 
        request.title.toLowerCase().includes(query) || 
        request.description.toLowerCase().includes(query) ||
        request.userName?.toLowerCase().includes(query)
      );
    }
    
    // Sort by most recent and most prayed
    filtered.sort((a, b) => {
      if (b.prayers !== a.prayers) {
        return b.prayers - a.prayers;
      }
      return b.createdAt?.seconds - a.createdAt?.seconds;
    });
    
    setFilteredRequests(filtered);
  }, [prayerRequests, selectedCategory, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;

    try {
      const requestData = {
        ...formData,
        userId: currentUser?.uid || 'anonymous',
        userName: formData.isAnonymous ? 'Anonymous' : (currentUser?.displayName || 'Guest User'),
        email: currentUser?.email || '',
        userPhoto: currentUser?.photoURL || '',
        status: 'pending',
        prayers: 0,
        isAnonymous: formData.isAnonymous,
        privacy: formData.privacy,
        createdAt: new Date()
      };

      await addPrayerRequest(requestData);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        isAnonymous: false,
        category: 'general',
        privacy: 'public'
      });
      setShowRequestForm(false);
      
      // Show success message
      alert('Prayer request submitted successfully!');
    } catch (error) {
      console.error('Error adding prayer request:', error);
      alert('Failed to submit prayer request. Please try again.');
    }
  };

  const handlePray = async (requestId) => {
    // Allow prayer without sign-in
    const userId = currentUser?.uid || `guest_${Date.now()}`;
    
    // Optimistic update
    setPrayedRequests(prev => new Set([...prev, requestId]));
    
    try {
      await prayForRequest(requestId, userId);
    } catch (error) {
      console.error('Error praying for request:', error);
      // Revert optimistic update on error
      setPrayedRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
    }
  };

  const handleUpdateStatus = async (requestId, status) => {
    if (userRole !== 'admin' && userRole !== 'pastor') {
      alert('Only admins and pastors can update prayer request status.');
      return;
    }
    
    try {
      await updatePrayerRequestStatus(requestId, status);
      alert(`Prayer request marked as ${status}`);
    } catch (error) {
      console.error('Error updating prayer request:', error);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    
    const now = new Date();
    const time = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPrivacyIcon = (privacy) => {
    const option = privacyOptions.find(opt => opt.value === privacy);
    const Icon = option?.icon || Eye;
    return <Icon size={14} />;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: '#f59e0b', label: 'Pending' },
      prayed: { color: '#3b82f6', label: 'Being Prayed For' },
      answered: { color: '#10b981', label: 'Answered' },
      'in-progress': { color: '#8b5cf6', label: 'In Progress' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span 
        className={styles.statusBadge}
        style={{ backgroundColor: `${config.color}15`, color: config.color }}
      >
        {config.label}
      </span>
    );
  };

  return (
    <div className={styles.prayer}>
      <div className={styles.container}>
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.hero}
        >
          <div className={styles.heroContent}>
            <div className={styles.heroIcon}>
              <Heart size={48} />
            </div>
            <div>
              <h1 className={styles.title}>Prayer Wall</h1>
              <p className={styles.subtitle}>
                Share your prayer needs and join others in prayer. 
                <br />
                <strong>No sign-in required to pray for others!</strong>
              </p>
            </div>
          </div>
          
          <div className={styles.heroStats}>
            <div className={styles.statCard}>
              <TrendingUp size={20} className={styles.statIcon} />
              <div>
                <span className={styles.statNumber}>{prayerRequests.length}</span>
                <span className={styles.statLabel}>Total Requests</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <Heart size={20} className={styles.statIcon} />
              <div>
                <span className={styles.statNumber}>
                  {prayerRequests.reduce((acc, req) => acc + (req.prayers || 0), 0)}
                </span>
                <span className={styles.statLabel}>Prayers Offered</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <CheckCircle size={20} className={styles.statIcon} />
              <div>
                <span className={styles.statNumber}>
                  {prayerRequests.filter(r => r.status === 'answered').length}
                </span>
                <span className={styles.statLabel}>Answered Prayers</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Main Content */}
        <div className={styles.mainContent}>
          {/* Left Column - Form & Filters */}
          <div className={styles.leftColumn}>
            {/* Add Request Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={styles.addRequestCard}
            >
              <div className={styles.cardHeader}>
                <h3>Share Your Prayer Request</h3>
                <p>Anyone can share - no account needed</p>
              </div>
              
              {!showRequestForm ? (
                <button
                  onClick={() => setShowRequestForm(true)}
                  className={styles.requestButton}
                >
                  <Plus size={20} />
                  Create Prayer Request
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={styles.requestForm}
                >
                  <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                      <input
                        type="text"
                        placeholder="What do you need prayer for?"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className={styles.titleInput}
                        required
                      />
                    </div>
                    
                    <div className={styles.formGroup}>
                      <textarea
                        placeholder="Share more details about your prayer need..."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className={styles.descriptionInput}
                        rows={4}
                        required
                      />
                    </div>
                    
                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label>Category</label>
                        <div className={styles.categorySelect}>
                          {categories.slice(1).map(cat => (
                            <button
                              key={cat.value}
                              type="button"
                              className={`${styles.categoryOption} ${formData.category === cat.value ? styles.active : ''}`}
                              onClick={() => setFormData({ ...formData, category: cat.value })}
                              style={{ borderColor: cat.color }}
                            >
                              <span className={styles.emoji}>{cat.emoji}</span>
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label>Privacy Settings</label>
                        <div className={styles.privacyOptions}>
                          {privacyOptions.map(option => {
                            const Icon = option.icon;
                            return (
                              <label 
                                key={option.value} 
                                className={`${styles.privacyOption} ${formData.privacy === option.value ? styles.active : ''}`}
                              >
                                <input
                                  type="radio"
                                  name="privacy"
                                  value={option.value}
                                  checked={formData.privacy === option.value}
                                  onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}
                                />
                                <Icon size={16} />
                                <span>{option.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.formActions}>
                      <label className={styles.anonymousCheckbox}>
                        <input
                          type="checkbox"
                          checked={formData.isAnonymous}
                          onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                        />
                        <span>Post anonymously</span>
                      </label>
                      
                      <div className={styles.actionButtons}>
                        <button
                          type="button"
                          onClick={() => setShowRequestForm(false)}
                          className={styles.cancelButton}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className={styles.submitButton}
                        >
                          <Send size={16} />
                          Submit Request
                        </button>
                      </div>
                    </div>
                  </form>
                </motion.div>
              )}
            </motion.div>

            {/* Filters Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={styles.filtersCard}
            >
              <div className={styles.cardHeader}>
                <h3>Filter & Search</h3>
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={styles.toggleFilters}
                >
                  <Filter size={16} />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
              </div>
              
              <div className={styles.searchBox}>
                <Search size={18} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search prayer requests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={styles.filterOptions}
                  >
                    <div className={styles.filterGroup}>
                      <label>Category</label>
                      <div className={styles.categoryFilters}>
                        {categories.map(cat => (
                          <button
                            key={cat.value}
                            type="button"
                            className={`${styles.categoryFilter} ${selectedCategory === cat.value ? styles.active : ''}`}
                            onClick={() => setSelectedCategory(cat.value)}
                            style={{
                              backgroundColor: selectedCategory === cat.value ? cat.color : 'transparent',
                              color: selectedCategory === cat.value ? 'white' : cat.color
                            }}
                          >
                            <span className={styles.emoji}>{cat.emoji}</span>
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Prayer Guide */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={styles.guideCard}
            >
              <h3>How to Use This Wall</h3>
              <div className={styles.guideSteps}>
                <div className={styles.step}>
                  <div className={styles.stepNumber}>1</div>
                  <div className={styles.stepContent}>
                    <h4>Share Your Need</h4>
                    <p>Submit your prayer request anonymously or with your name</p>
                  </div>
                </div>
                <div className={styles.step}>
                  <div className={styles.stepNumber}>2</div>
                  <div className={styles.stepContent}>
                    <h4>Pray for Others</h4>
                    <p>Click "I Prayed" to support others in prayer</p>
                  </div>
                </div>
                <div className={styles.step}>
                  <div className={styles.stepNumber}>3</div>
                  <div className={styles.stepContent}>
                    <h4>Receive Prayer</h4>
                    <p>Our prayer team will pray for every request</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Prayer Requests */}
          <div className={styles.rightColumn}>
            <div className={styles.requestsHeader}>
              <h2>Prayer Requests ({filteredRequests.length})</h2>
              <div className={styles.sortOptions}>
                <span>Sorted by: Most Prayed</span>
              </div>
            </div>

            <div className={styles.requestsGrid}>
              <AnimatePresence>
                {filteredRequests.length > 0 ? (
                  filteredRequests.map((request, index) => (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      className={`${styles.requestCard} ${request.privacy === 'private' ? styles.private : ''}`}
                    >
                      {request.privacy === 'private' && (
                        <div className={styles.privateBadge}>
                          <Shield size={12} />
                          Private (Admin Only)
                        </div>
                      )}
                      
                      <div className={styles.cardTop}>
                        <div className={styles.requestMeta}>
                          <span 
                            className={styles.categoryBadge}
                            style={{ backgroundColor: categories.find(c => c.value === request.category)?.color + '20' }}
                          >
                            {categories.find(c => c.value === request.category)?.emoji}
                            {categories.find(c => c.value === request.category)?.label}
                          </span>
                          
                          <div className={styles.metaInfo}>
                            <span className={styles.time}>
                              <Clock size={12} />
                              {formatTime(request.createdAt)}
                            </span>
                            <span className={styles.privacy}>
                              {getPrivacyIcon(request.privacy)}
                              {request.privacy}
                            </span>
                          </div>
                        </div>
                        
                        {getStatusBadge(request.status)}
                      </div>
                      
                      <div className={styles.cardContent}>
                        <h3 className={styles.requestTitle}>{request.title}</h3>
                        <p className={styles.requestDescription}>{request.description}</p>
                      </div>
                      
                      <div className={styles.cardBottom}>
                        <div className={styles.userInfo}>
                          {request.isAnonymous ? (
                            <div className={styles.anonymousUser}>
                              <Users size={14} />
                              <span>Anonymous</span>
                            </div>
                          ) : (
                            <div className={styles.user}>
                              {request.userPhoto && (
                                <img src={request.userPhoto} alt={request.userName} className={styles.userAvatar} />
                              )}
                              <span>{request.userName}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className={styles.cardActions}>
                          <button
                            onClick={() => handlePray(request.id)}
                            className={`${styles.prayButton} ${prayedRequests.has(request.id) ? styles.prayed : ''}`}
                          >
                            <Heart size={16} fill={prayedRequests.has(request.id) ? 'currentColor' : 'none'} />
                            <span>
                              {prayedRequests.has(request.id) ? 'Prayed' : 'I Prayed'} ({request.prayers || 0})
                            </span>
                          </button>
                          
                          {(userRole === 'admin' || userRole === 'pastor') && (
                            <div className={styles.adminActions}>
                              <select
                                value={request.status}
                                onChange={(e) => handleUpdateStatus(request.id, e.target.value)}
                                className={styles.statusSelect}
                              >
                                <option value="pending">Mark as Pending</option>
                                <option value="prayed">Mark as Being Prayed For</option>
                                <option value="in-progress">Mark as In Progress</option>
                                <option value="answered">Mark as Answered</option>
                              </select>
                            </div>
                          )}
                          
                          <button className={styles.commentButton}>
                            <MessageCircle size={16} />
                            <span>Encourage</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={styles.noResults}
                  >
                    <Heart size={64} className={styles.noResultsIcon} />
                    <h3>No prayer requests found</h3>
                    <p>{searchQuery ? 'Try a different search term' : 'Be the first to share a prayer request!'}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Admin Notice */}
            {(userRole === 'admin' || userRole === 'pastor') && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={styles.adminNotice}
              >
                <Shield size={20} />
                <div>
                  <h4>Admin Panel Access</h4>
                  <p>You can view all prayer requests and update their status in the Admin Dashboard.</p>
                  <a href="/admin/prayers" className={styles.adminLink}>
                    Go to Prayer Admin Panel →
                  </a>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Encouragement Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={styles.encouragement}
        >
          <div className={styles.encouragementContent}>
            <Heart size={32} className={styles.encouragementIcon} />
            <div>
              <h2>Every Prayer Matters</h2>
              <p>
                Whether you're sharing a request or praying for others, 
                you're participating in a powerful community of faith.
                Our prayer team reviews every request and prays for your needs.
              </p>
            </div>
          </div>
          <button className={styles.shareWallButton}>
            <Share size={16} />
            Share This Prayer Wall
          </button>
        </motion.section>
      </div>
    </div>
  );
};

export default Prayer;