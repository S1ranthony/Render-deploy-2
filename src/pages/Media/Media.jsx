import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Video,
  Image as ImageIcon,
  Music,
  Filter,
  Search,
  Calendar,
  Eye,
  Heart,
  Share2,
  Download,
  Clock,
  User,
  ChevronRight,
  ChevronLeft,
  Youtube,
  Instagram,
  Facebook,
  Twitter,
  MessageCircle,
  BookOpen,
  FileText,
  Sparkles,
  Star,
  TrendingUp,
  Volume2,
  ExternalLink,
  Menu,
  X,
  Grid,
  List,
  SkipBack,
  SkipForward,
  Pause,
  PlayCircle,
  Headphones,
  Book,
  Award,
  Users,
  ThumbsUp,
  MessageSquare,
  Bookmark,
  Maximize2,
  VolumeX,
  Volume1,
  Repeat,
  Shuffle,
  Cast,
  Airplay
} from 'lucide-react';
import styles from './Media.module.css';

// Configuration
const CONFIG = {
  youtube: 'http://www.youtube.com/@PlatformofFaithaRevivalFamily',
  telegram: 'https://t.me/platformoffaith',
  instagram: 'https://instagram.com/platformoffaith',
  facebook: 'https://facebook.com/platformoffaith'
};

const Media = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [media, setMedia] = useState([]);
  const [featuredMedia, setFeaturedMedia] = useState(null);
  const [shorts, setShorts] = useState([]);
  const [activeShort, setActiveShort] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const shortsContainerRef = useRef(null);
  const videoRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);

  // Media categories
  const categories = [
    { id: 'all', label: 'All Content', icon: <Grid size={18} />, count: 0, color: '#6366f1' },
    { id: 'sermon', label: 'Sermons', icon: <Video size={18} />, count: 12, color: '#3b82f6' },
    { id: 'devotional', label: 'Devotionals', icon: <BookOpen size={18} />, count: 24, color: '#10b981' },
    { id: 'worship', label: 'Worship', icon: <Music size={18} />, count: 18, color: '#8b5cf6' },
    { id: 'teaching', label: 'Teachings', icon: <Book size={18} />, count: 8, color: '#f59e0b' },
    { id: 'testimony', label: 'Testimonies', icon: <MessageCircle size={18} />, count: 15, color: '#ec4899' },
    { id: 'short', label: 'Shorts', icon: <Sparkles size={18} />, count: 36, color: '#ef4444' },
    { id: 'resource', label: 'Resources', icon: <FileText size={18} />, count: 7, color: '#06b6d4' }
  ];

  // Sort options
  const sortOptions = [
    { id: 'newest', label: 'Newest First' },
    { id: 'popular', label: 'Most Popular' },
    { id: 'trending', label: 'Trending Now' },
    { id: 'duration', label: 'By Duration' },
    { id: 'alphabetical', label: 'A to Z' }
  ];

  // Initialize with sample data
  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      const mockMedia = [
        {
          id: 1,
          title: 'The Power of Faith in Daily Life',
          type: 'sermon',
          category: 'sermon',
          duration: '45:32',
          views: 1247,
          likes: 89,
          date: '2024-01-15',
          thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop',
          youtubeId: 'dQw4w9WgXcQ',
          description: 'A deep dive into how faith transforms our everyday experiences. Discover practical ways to strengthen your faith journey.',
          pastor: 'Pastor John Smith',
          series: 'Faith Series',
          tags: ['faith', 'transformation', 'spiritual growth'],
          isFeatured: true,
          isNew: true,
          rating: 4.9
        },
        {
          id: 2,
          title: 'Morning Devotion: Peace in Chaos',
          type: 'devotional',
          category: 'devotional',
          duration: '15:20',
          views: 892,
          likes: 45,
          date: '2024-01-14',
          thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w-800&auto=format&fit=crop',
          description: 'Start your day with peace and purpose through this guided devotional. Perfect for morning meditation.',
          author: 'Pastor Sarah',
          tags: ['peace', 'devotion', 'morning'],
          isFeatured: false,
          isNew: true,
          rating: 4.7
        },
        {
          id: 3,
          title: 'Worship Night: Live Recording',
          type: 'worship',
          category: 'worship',
          duration: '28:15',
          views: 1567,
          likes: 123,
          date: '2024-01-12',
          thumbnail: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop',
          youtubeId: '9bZkp7q19f0',
          description: 'Powerful worship from our weekly service featuring contemporary Christian music.',
          worshipLeader: 'Grace Worship Team',
          tags: ['worship', 'music', 'live'],
          isFeatured: true,
          isNew: false,
          rating: 4.8
        },
        {
          id: 4,
          title: 'Bible Study: Romans 8 Deep Dive',
          type: 'teaching',
          category: 'teaching',
          duration: '52:10',
          views: 934,
          likes: 67,
          date: '2024-01-10',
          thumbnail: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop',
          description: 'Comprehensive study of Romans chapter 8 with practical applications for modern believers.',
          teacher: 'Dr. Michael Brown',
          tags: ['bible study', 'romans', 'teaching'],
          isFeatured: false,
          isNew: false,
          rating: 4.9
        },
        {
          id: 5,
          title: 'Healing Journey Testimony',
          type: 'testimony',
          category: 'testimony',
          duration: '22:45',
          views: 1789,
          likes: 156,
          date: '2024-01-05',
          thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop',
          youtubeId: 'kJQP7kiw5Fk',
          description: 'Inspiring testimony of God\'s healing power in our member\'s life.',
          person: 'Mary Johnson',
          tags: ['testimony', 'healing', 'miracle'],
          isFeatured: true,
          isNew: false,
          rating: 5.0
        },
        {
          id: 6,
          title: 'Prayer Guide for Spiritual Growth',
          type: 'resource',
          category: 'resource',
          views: 567,
          likes: 34,
          date: '2024-01-08',
          thumbnail: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop',
          description: 'Complete prayer guide with daily prayer points for spiritual development.',
          fileType: 'PDF',
          tags: ['prayer', 'guide', 'resource'],
          isFeatured: false,
          isNew: true,
          rating: 4.6
        },
        {
          id: 7,
          title: 'Sunday Service Highlights',
          type: 'short',
          category: 'short',
          duration: '0:45',
          views: '2.5k',
          likes: 189,
          date: '2024-01-13',
          thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop',
          description: 'Quick highlights from last Sunday\'s powerful service.',
          tags: ['highlights', 'short', 'service'],
          isFeatured: true,
          isNew: true,
          rating: 4.8
        },
        {
          id: 8,
          title: 'Financial Wisdom from Proverbs',
          type: 'teaching',
          category: 'teaching',
          duration: '38:22',
          views: 721,
          likes: 42,
          date: '2024-01-07',
          thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop',
          description: 'Biblical principles for financial management and stewardship.',
          teacher: 'Pastor David Chen',
          tags: ['finance', 'proverbs', 'wisdom'],
          isFeatured: false,
          isNew: false,
          rating: 4.7
        }
      ];

      const mockShorts = [
        {
          id: 1,
          title: 'Prayer Moment',
          duration: '0:45',
          views: '1.2k',
          thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&auto=format&fit=crop',
          videoUrl: '#',
          category: 'prayer',
          likes: 89
        },
        {
          id: 2,
          title: 'Bible Verse of the Day',
          duration: '0:30',
          views: '2.5k',
          thumbnail: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop',
          videoUrl: '#',
          category: 'bible',
          likes: 156
        },
        {
          id: 3,
          title: 'Worship Snippet',
          duration: '1:00',
          views: '3.1k',
          thumbnail: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&auto=format&fit=crop',
          videoUrl: '#',
          category: 'worship',
          likes: 234
        },
        {
          id: 4,
          title: 'Faith Quote',
          duration: '0:50',
          views: '1.8k',
          thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop',
          videoUrl: '#',
          category: 'inspiration',
          likes: 98
        },
        {
          id: 5,
          title: 'Quick Teaching',
          duration: '0:55',
          views: '2.2k',
          thumbnail: 'https://images.unsplash.com/photo-1516496636080-14fb876e029d?w=400&auto=format&fit=crop',
          videoUrl: '#',
          category: 'teaching',
          likes: 167
        }
      ];

      setMedia(mockMedia);
      setFeaturedMedia(mockMedia[0]);
      setShorts(mockShorts);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter media based on active filter and search
  const filteredMedia = media.filter(item => {
    const matchesFilter = activeFilter === 'all' || item.category === activeFilter;
    const matchesSearch = searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesFilter && matchesSearch;
  });

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format number with commas
  const formatNumber = (num) => {
    if (typeof num === 'string') return num;
    return num.toLocaleString();
  };

  // Get category info
  const getCategoryInfo = (categoryId) => {
    return categories.find(cat => cat.id === categoryId) || categories[0];
  };

  // Handle short navigation
  const nextShort = () => {
    setActiveShort((prev) => (prev + 1) % shorts.length);
  };

  const prevShort = () => {
    setActiveShort((prev) => (prev - 1 + shorts.length) % shorts.length);
  };

  // Handle media selection
  const handleMediaSelect = (item) => {
    setSelectedMedia(item);
    setShowMediaModal(true);
  };

  // Handle play/pause
  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // In real app, control video element
  };

  // Handle volume change
  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  // Handle time update
  const handleTimeUpdate = (e) => {
    setCurrentTime(e.target.value);
  };

  // Toggle mute
  const toggleMute = () => {
    setIsMuted(!isMuted);
    setVolume(isMuted ? 50 : 0);
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    // In real app, use Fullscreen API
  };

  // Handle subscribe
  const handleSubscribe = () => {
    setSubscribed(!subscribed);
    alert(subscribed ? 'Unsubscribed from updates' : 'Subscribed to updates!');
  };

  // Handle share
  const handleShare = async (item) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: item.description,
          url: item.youtubeId ? `https://youtu.be/${item.youtubeId}` : window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(
        `${item.title}\n\n${item.description}\n${item.youtubeId ? `Watch: https://youtu.be/${item.youtubeId}` : ''}`
      );
      alert('Link copied to clipboard!');
    }
  };

  // Handle download
  const handleDownload = (item) => {
    alert(`Downloading: ${item.title}`);
    // In real app, initiate download
  };

  // Handle like
  const handleLike = (itemId) => {
    setMedia(prev => prev.map(item => 
      item.id === itemId ? { ...item, likes: item.likes + 1 } : item
    ));
    // In real app, send to backend
  };

  // Handle bookmark
  const handleBookmark = (itemId) => {
    alert('Added to bookmarks');
    // In real app, add to bookmarks
  };

  // Render loading skeleton
  if (isLoading) {
    return (
      <div className={styles.media}>
        <div className={styles.container}>
          {/* Hero Skeleton */}
          <div className={styles.heroSkeleton}>
            <div className={styles.skeletonTitle}></div>
            <div className={styles.skeletonSubtitle}></div>
            <div className={styles.skeletonButtons}>
              <div className={styles.skeletonButton}></div>
              <div className={styles.skeletonButton}></div>
            </div>
          </div>

          {/* Content Skeleton */}
          <div className={styles.contentSkeleton}>
            <div className={styles.skeletonFilters}></div>
            <div className={styles.skeletonGrid}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className={styles.skeletonCard}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.media}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.heroBackground}></div>
        <div className={styles.container}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className={styles.heroContent}
          >
            <div className={styles.heroBadge}>
              <Sparkles size={16} />
              <span>Jesus Christ Is Lord Online Church Media Library</span>
            </div>
            
            <h1 className={styles.heroTitle}>
              Grow Your Faith Through
              <span className={styles.heroHighlight}> Inspiring Content</span>
            </h1>
            
            <p className={styles.heroSubtitle}>
              Discover powerful sermons, uplifting worship, and transformative teachings 
              to strengthen your spiritual journey.
            </p>
            
            <div className={styles.heroActions}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={styles.primaryButton}
                onClick={() => {
                  const featuredSection = document.querySelector(`.${styles.featuredSection}`);
                  featuredSection?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <PlayCircle size={20} />
                Start Watching
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={styles.secondaryButton}
                onClick={handleSubscribe}
              >
                <Youtube size={20} />
                {subscribed ? 'Subscribed' : 'Subscribe to YouTube'}
              </motion.button>
            </div>

            {/* Stats */}
            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <div className={styles.statNumber}>{media.length}+</div>
                <div className={styles.statLabel}>Media Files</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statNumber}>24/7</div>
                <div className={styles.statLabel}>Available</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statNumber}>100%</div>
                <div className={styles.statLabel}>Free Access</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Social Media Bar */}
      <div className={styles.socialBar}>
        <div className={styles.container}>
          <div className={styles.socialLinks}>
            <a href={CONFIG.youtube} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              <Youtube size={20} />
              <span>YouTube Channel</span>
              <ExternalLink size={14} />
            </a>
            <a href={CONFIG.telegram} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              <MessageCircle size={20} />
              <span>Telegram Updates</span>
              <ExternalLink size={14} />
            </a>
            <a href={CONFIG.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              <Instagram size={20} />
              <span>Instagram</span>
              <ExternalLink size={14} />
            </a>
            <a href={CONFIG.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
              <Facebook size={20} />
              <span>Facebook Page</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.container}>
        {/* Featured Media */}
        {featuredMedia && (
          <section className={styles.featuredSection}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitleWrapper}>
                <Star size={24} className={styles.sectionIcon} />
                <h2 className={styles.sectionTitle}>Featured Content</h2>
                <div className={styles.liveIndicator}>
                  <div className={styles.liveDot}></div>
                  <span>Live Every Sunday</span>
                </div>
              </div>
              <div className={styles.sectionControls}>
                <button className={styles.viewModeButton} onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
                  {viewMode === 'grid' ? <List size={20} /> : <Grid size={20} />}
                </button>
                <button className={styles.filterToggle} onClick={() => setShowFilters(!showFilters)}>
                  <Filter size={20} />
                  Filters
                </button>
              </div>
            </div>

            {/* Featured Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={styles.featuredCard}
            >
              <div className={styles.featuredMedia}>
                <div className={styles.featuredThumbnail}>
                  <img src={featuredMedia.thumbnail} alt={featuredMedia.title} />
                  <div className={styles.thumbnailOverlay}>
                    <button className={styles.playButtonLarge} onClick={() => handleMediaSelect(featuredMedia)}>
                      <Play size={32} fill="currentColor" />
                    </button>
                  </div>
                  <div className={styles.featuredBadges}>
                    <span className={styles.badgeFeatured}>
                      <Star size={12} />
                      Featured
                    </span>
                    <span className={styles.badgeNew}>
                      New
                    </span>
                    <span className={styles.badgeDuration}>
                      <Clock size={12} />
                      {featuredMedia.duration}
                    </span>
                  </div>
                </div>
                
                <div className={styles.featuredContent}>
                  <div className={styles.categoryTag} style={{ backgroundColor: `${getCategoryInfo(featuredMedia.category).color}20`, color: getCategoryInfo(featuredMedia.category).color }}>
                    {getCategoryInfo(featuredMedia.category).icon}
                    {getCategoryInfo(featuredMedia.category).label}
                  </div>
                  
                  <h3 className={styles.featuredTitle}>{featuredMedia.title}</h3>
                  <p className={styles.featuredDescription}>{featuredMedia.description}</p>
                  
                  <div className={styles.featuredMeta}>
                    <div className={styles.metaItem}>
                      <User size={16} />
                      <span>{featuredMedia.pastor || featuredMedia.author || 'Jesus Christ Is Lord Online Church'}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Calendar size={16} />
                      <span>{formatDate(featuredMedia.date)}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <Eye size={16} />
                      <span>{formatNumber(featuredMedia.views)} views</span>
                    </div>
                    <div className={styles.metaItem}>
                      <ThumbsUp size={16} />
                      <span>{formatNumber(featuredMedia.likes)} likes</span>
                    </div>
                  </div>

                  <div className={styles.featuredActions}>
                    <button className={styles.actionButton} onClick={() => handleMediaSelect(featuredMedia)}>
                      <Play size={18} />
                      Watch Now
                    </button>
                    <button className={styles.actionButton} onClick={() => handleShare(featuredMedia)}>
                      <Share2 size={18} />
                      Share
                    </button>
                    <button className={styles.actionButton} onClick={() => handleDownload(featuredMedia)}>
                      <Download size={18} />
                      Download
                    </button>
                    <button className={styles.actionButton} onClick={() => handleBookmark(featuredMedia.id)}>
                      <Bookmark size={18} />
                      Save
                    </button>
                  </div>

                  {/* Tags */}
                  <div className={styles.tags}>
                    {featuredMedia.tags?.map((tag, index) => (
                      <span key={index} className={styles.tag}>#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* Filters and Search */}
        <section className={`${styles.filtersSection} ${showFilters ? styles.filtersVisible : ''}`}>
          <div className={styles.searchContainer}>
            <Search size={20} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search sermons, teachings, devotionals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
            <button className={styles.searchButton}>
              <Search size={20} />
            </button>
          </div>

          <div className={styles.filtersRow}>
            {/* Category Filters */}
            <div className={styles.categoryFilters}>
              <div className={styles.filterScroll}>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setActiveFilter(category.id)}
                    className={`${styles.categoryButton} ${activeFilter === category.id ? styles.categoryButtonActive : ''}`}
                    style={activeFilter === category.id ? { 
                      backgroundColor: category.color,
                      borderColor: category.color 
                    } : {}}
                  >
                    <span className={styles.categoryIcon}>{category.icon}</span>
                    <span className={styles.categoryLabel}>{category.label}</span>
                    <span className={styles.categoryCount}>{category.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div className={styles.sortContainer}>
              <select className={styles.sortSelect}>
                {sortOptions.map(option => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Media Grid/List */}
        <section className={styles.mediaSection}>
          <div className={styles.mediaHeader}>
            <h3 className={styles.mediaTitle}>
              {activeFilter === 'all' ? 'All Content' : getCategoryInfo(activeFilter).label}
              <span className={styles.mediaCount}> ({filteredMedia.length} items)</span>
            </h3>
            
            <div className={styles.mediaControls}>
              <div className={styles.viewToggle}>
                <button 
                  className={`${styles.viewToggleButton} ${viewMode === 'grid' ? styles.active : ''}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid size={18} />
                </button>
                <button 
                  className={`${styles.viewToggleButton} ${viewMode === 'list' ? styles.active : ''}`}
                  onClick={() => setViewMode('list')}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>

          {filteredMedia.length > 0 ? (
            <div className={`${styles.mediaContainer} ${viewMode === 'list' ? styles.listView : ''}`}>
              {filteredMedia.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className={styles.mediaItem}
                  onClick={() => handleMediaSelect(item)}
                >
                  {/* Thumbnail */}
                  <div className={styles.mediaThumbnail}>
                    <div className={styles.thumbnailWrapper}>
                      <img src={item.thumbnail} alt={item.title} />
                      <div className={styles.thumbnailOverlay}>
                        <button className={styles.playButton}>
                          <Play size={24} fill="currentColor" />
                        </button>
                        {item.duration && (
                          <div className={styles.durationBadge}>
                            <Clock size={12} />
                            {item.duration}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Category Tag */}
                    <div className={styles.itemCategory} style={{ backgroundColor: `${getCategoryInfo(item.category).color}20` }}>
                      {getCategoryInfo(item.category).icon}
                    </div>

                    {/* New Badge */}
                    {item.isNew && (
                      <div className={styles.newBadge}>NEW</div>
                    )}
                  </div>

                  {/* Content */}
                  <div className={styles.mediaContent}>
                    <div className={styles.mediaHeaderRow}>
                      <h4 className={styles.mediaItemTitle}>{item.title}</h4>
                      <button className={styles.bookmarkButton} onClick={(e) => { e.stopPropagation(); handleBookmark(item.id); }}>
                        <Bookmark size={18} />
                      </button>
                    </div>
                    
                    <p className={styles.mediaItemDescription}>{item.description}</p>
                    
                    <div className={styles.mediaMeta}>
                      <div className={styles.metaItem}>
                        <Calendar size={14} />
                        <span>{formatDate(item.date)}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <Eye size={14} />
                        <span>{formatNumber(item.views)}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <ThumbsUp size={14} />
                        <span>{formatNumber(item.likes)}</span>
                      </div>
                    </div>

                    <div className={styles.mediaActions}>
                      <button 
                        className={styles.actionButtonSmall}
                        onClick={(e) => { e.stopPropagation(); handleMediaSelect(item); }}
                      >
                        <Play size={16} />
                        Play
                      </button>
                      <button 
                        className={styles.actionButtonSmall}
                        onClick={(e) => { e.stopPropagation(); handleShare(item); }}
                      >
                        <Share2 size={16} />
                      </button>
                      <button 
                        className={styles.actionButtonSmall}
                        onClick={(e) => { e.stopPropagation(); handleLike(item.id); }}
                      >
                        <Heart size={16} />
                        {item.likes}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className={styles.noResults}>
              <Video size={64} />
              <h3>No content found</h3>
              <p>Try adjusting your search or filter criteria</p>
              <button 
                className={styles.resetButton}
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Shorts Section */}
        <section className={styles.shortsSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleWrapper}>
              <Sparkles size={24} className={styles.sectionIcon} />
              <h2 className={styles.sectionTitle}>Quick Inspiration</h2>
              <span className={styles.sectionSubtitle}>Short videos for your daily devotion</span>
            </div>
            <div className={styles.shortsControls}>
              <button className={styles.navButton} onClick={prevShort}>
                <ChevronLeft size={20} />
              </button>
              <button className={styles.navButton} onClick={nextShort}>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className={styles.shortsContainer}>
            <div className={styles.shortsViewport}>
              <div className={styles.shortsTrack} style={{ transform: `translateX(-${activeShort * 320}px)` }}>
                {shorts.map((short, index) => (
                  <motion.div
                    key={short.id}
                    className={`${styles.shortItem} ${index === activeShort ? styles.shortActive : ''}`}
                    onClick={() => setActiveShort(index)}
                  >
                    <div className={styles.shortThumbnail}>
                      <img src={short.thumbnail} alt={short.title} />
                      <div className={styles.shortOverlay}>
                        <button className={styles.shortPlayButton}>
                          <Play size={24} fill="currentColor" />
                        </button>
                      </div>
                      <div className={styles.shortDuration}>
                        <Clock size={12} />
                        {short.duration}
                      </div>
                    </div>
                    <div className={styles.shortContent}>
                      <h4 className={styles.shortTitle}>{short.title}</h4>
                      <div className={styles.shortStats}>
                        <span><Eye size={12} /> {short.views}</span>
                        <span><Heart size={12} /> {short.likes}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Shorts Progress */}
            <div className={styles.shortsProgress}>
              {shorts.map((_, index) => (
                <button
                  key={index}
                  className={`${styles.progressDot} ${index === activeShort ? styles.progressDotActive : ''}`}
                  onClick={() => setActiveShort(index)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Testimony Section */}
        <section className={styles.testimonySection}>
          <div className={styles.testimonyBackground}></div>
          <div className={styles.testimonyContent}>
            <MessageCircle size={48} className={styles.testimonyIcon} />
            <h2 className={styles.testimonyTitle}>Share Your Testimony</h2>
            <p className={styles.testimonySubtitle}>
              Your story can inspire others. Share how God has worked in your life.
            </p>
            <textarea
              className={styles.testimonyInput}
              placeholder="Share your testimony here..."
              rows={4}
            />
            <div className={styles.testimonyActions}>
              <button className={styles.testimonyButton}>
                <MessageCircle size={18} />
                Submit Testimony
              </button>
              <p className={styles.testimonyNote}>
                All submissions are reviewed before publishing
              </p>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className={styles.newsletterSection}>
          <div className={styles.newsletterContent}>
            <h2 className={styles.newsletterTitle}>Stay Updated</h2>
            <p className={styles.newsletterSubtitle}>
              Get notified about new sermons, events, and inspirational content
            </p>
            <div className={styles.newsletterForm}>
              <input
                type="email"
                placeholder="Enter your email"
                className={styles.newsletterInput}
              />
              <button className={styles.newsletterButton}>
                Subscribe
              </button>
            </div>
            <p className={styles.newsletterNote}>
              No spam. Unsubscribe anytime.
            </p>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerContent}>
            <div className={styles.footerLogo}>
              <div className={styles.logoIcon}>🙏</div>
              <div className={styles.logoText}>
                <h3>Jesus Christ Is Lord Online Church</h3>
                <p>Revival Family</p>
              </div>
            </div>
            
            <div className={styles.footerLinks}>
              <div className={styles.linkGroup}>
                <h4>Media</h4>
                <a href="#">Sermons</a>
                <a href="#">Worship</a>
                <a href="#">Devotionals</a>
                <a href="#">Teachings</a>
              </div>
              <div className={styles.linkGroup}>
                <h4>Connect</h4>
                <a href={CONFIG.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
                <a href={CONFIG.telegram} target="_blank" rel="noopener noreferrer">Telegram</a>
                <a href={CONFIG.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
                <a href={CONFIG.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
              </div>
              <div className={styles.linkGroup}>
                <h4>Support</h4>
                <a href="#">Prayer Requests</a>
                <a href="#">Contact Us</a>
                <a href="#">Donate</a>
                <a href="#">Volunteer</a>
              </div>
            </div>
          </div>
          
          <div className={styles.footerBottom}>
            <p>© 2024 Jesus Christ Is Lord Online Church Revival Family. All rights reserved.</p>
            <div className={styles.footerLegal}>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Media Modal */}
      <AnimatePresence>
        {showMediaModal && selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.mediaModal}
          >
            <div className={styles.modalContent}>
              {/* Modal Header */}
              <div className={styles.modalHeader}>
                <button className={styles.modalClose} onClick={() => setShowMediaModal(false)}>
                  <X size={24} />
                </button>
                <h3 className={styles.modalTitle}>{selectedMedia.title}</h3>
              </div>

              {/* Video Player */}
              <div className={styles.videoPlayer}>
                <div className={styles.playerContainer}>
                  <img src={selectedMedia.thumbnail} alt={selectedMedia.title} className={styles.videoThumbnail} />
                  <div className={styles.playerControls}>
                    <div className={styles.progressBar}>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={currentTime}
                        onChange={handleTimeUpdate}
                        className={styles.progressSlider}
                      />
                    </div>
                    
                    <div className={styles.controlsRow}>
                      <div className={styles.controlsLeft}>
                        <button className={styles.controlButton} onClick={handlePlayPause}>
                          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                        </button>
                        <button className={styles.controlButton} onClick={toggleMute}>
                          {isMuted || volume === 0 ? <VolumeX size={20} /> : volume < 50 ? <Volume1 size={20} /> : <Volume2 size={20} />}
                        </button>
                        <div className={styles.volumeControl}>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={volume}
                            onChange={handleVolumeChange}
                            className={styles.volumeSlider}
                          />
                        </div>
                        <div className={styles.timeDisplay}>
                          {Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')} / 
                          {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}
                        </div>
                      </div>
                      
                      <div className={styles.controlsRight}>
                        <button className={styles.controlButton} onClick={() => setPlaybackSpeed(playbackSpeed === 2 ? 1 : playbackSpeed + 0.5)}>
                          {playbackSpeed}x
                        </button>
                        <button className={styles.controlButton}>
                          <Repeat size={20} />
                        </button>
                        <button className={styles.controlButton} onClick={toggleFullscreen}>
                          <Maximize2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Info */}
              <div className={styles.modalInfo}>
                <div className={styles.infoHeader}>
                  <div className={styles.infoMeta}>
                    <span className={styles.views}>{formatNumber(selectedMedia.views)} views</span>
                    <span className={styles.date}>{formatDate(selectedMedia.date)}</span>
                    <div className={styles.rating}>
                      <Star size={16} />
                      <span>{selectedMedia.rating}</span>
                    </div>
                  </div>
                  
                  <div className={styles.infoActions}>
                    <button className={styles.infoButton} onClick={() => handleLike(selectedMedia.id)}>
                      <Heart size={20} />
                      <span>{selectedMedia.likes}</span>
                    </button>
                    <button className={styles.infoButton} onClick={() => handleShare(selectedMedia)}>
                      <Share2 size={20} />
                    </button>
                    <button className={styles.infoButton} onClick={() => handleDownload(selectedMedia)}>
                      <Download size={20} />
                    </button>
                    <button className={styles.infoButton} onClick={() => handleBookmark(selectedMedia.id)}>
                      <Bookmark size={20} />
                    </button>
                  </div>
                </div>

                <div className={styles.infoDescription}>
                  <h4>Description</h4>
                  <p>{selectedMedia.description}</p>
                </div>

                <div className={styles.infoTags}>
                  {selectedMedia.tags?.map((tag, index) => (
                    <span key={index} className={styles.infoTag}>#{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Media;