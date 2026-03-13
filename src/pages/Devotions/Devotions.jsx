// src/pages/Devotions/Devotions.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Heart, Share, Calendar, Clock, User, Bookmark } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Devotions.module.css';

const Devotions = () => {
  const { currentUser } = useAuth();
  const [devotions, setDevotions] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [savedDevotions, setSavedDevotions] = useState([]);

  useEffect(() => {
    // Mock devotions data
    const mockDevotions = [
      {
        id: 1,
        title: "Morning Peace",
        scripture: "Philippians 4:6-7",
        content: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.",
        author: "Pastor John Smith",
        duration: "5 min read",
        date: "2024-01-15",
        category: "peace",
        likes: 45,
        isSaved: false
      },
      {
        id: 2,
        title: "Strength in Weakness",
        scripture: "2 Corinthians 12:9",
        content: "But he said to me, 'My grace is sufficient for you, for my power is made perfect in weakness.' Therefore I will boast all the more gladly about my weaknesses, so that Christ's power may rest on me.",
        author: "Sarah Johnson",
        duration: "4 min read",
        date: "2024-01-14",
        category: "strength",
        likes: 67,
        isSaved: true
      },
      {
        id: 3,
        title: "The Good Shepherd",
        scripture: "Psalm 23:1-3",
        content: "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul.",
        author: "David Wilson",
        duration: "6 min read",
        date: "2024-01-13",
        category: "comfort",
        likes: 89,
        isSaved: false
      },
      {
        id: 4,
        title: "Faith Over Fear",
        scripture: "Isaiah 41:10",
        content: "So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.",
        author: "Maria Garcia",
        duration: "5 min read",
        date: "2024-01-12",
        category: "faith",
        likes: 56,
        isSaved: false
      },
      {
        id: 5,
        title: "God's Love",
        scripture: "Romans 8:38-39",
        content: "For I am convinced that neither death nor life, neither angels nor demons, neither the present nor the future, nor any powers, neither height nor depth, nor anything else in all creation, will be able to separate us from the love of God that is in Christ Jesus our Lord.",
        author: "Pastor John Smith",
        duration: "7 min read",
        date: "2024-01-11",
        category: "love",
        likes: 78,
        isSaved: true
      },
      {
        id: 6,
        title: "Hope in Christ",
        scripture: "Jeremiah 29:11",
        content: "For I know the plans I have for you,' declares the Lord, 'plans to prosper you and not to harm you, plans to give you hope and a future.",
        author: "Michael Brown",
        duration: "4 min read",
        date: "2024-01-10",
        category: "hope",
        likes: 92,
        isSaved: false
      }
    ];
    setDevotions(mockDevotions);
  }, []);

  const categories = [
    { key: 'all', label: 'All Devotions' },
    { key: 'peace', label: 'Peace' },
    { key: 'strength', label: 'Strength' },
    { key: 'comfort', label: 'Comfort' },
    { key: 'faith', label: 'Faith' },
    { key: 'love', label: 'Love' },
    { key: 'hope', label: 'Hope' }
  ];

  const filteredDevotions = activeCategory === 'all' 
    ? devotions 
    : devotions.filter(devotion => devotion.category === activeCategory);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleSaveDevotion = (devotionId) => {
    setDevotions(prev => prev.map(devotion =>
      devotion.id === devotionId 
        ? { ...devotion, isSaved: !devotion.isSaved }
        : devotion
    ));
  };

  const handleLikeDevotion = (devotionId) => {
    setDevotions(prev => prev.map(devotion =>
      devotion.id === devotionId 
        ? { ...devotion, likes: devotion.likes + 1 }
        : devotion
    ));
  };

  return (
    <div className={styles.devotions}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <BookOpen size={32} />
            </div>
            <div>
              <h1 className={styles.title}>Daily Devotions</h1>
              <p className={styles.subtitle}>
                Start your day with God's Word and spiritual inspiration
              </p>
            </div>
          </div>
          <div className={styles.headerStats}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>{devotions.length}</span>
              <span className={styles.statLabel}>Devotions</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {devotions.reduce((acc, curr) => acc + curr.likes, 0)}
              </span>
              <span className={styles.statLabel}>Total Likes</span>
            </div>
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={styles.categories}
        >
          {categories.map((category) => (
            <button
              key={category.key}
              onClick={() => setActiveCategory(category.key)}
              className={`${styles.categoryButton} ${
                activeCategory === category.key ? styles.categoryButtonActive : ''
              }`}
            >
              {category.label}
            </button>
          ))}
        </motion.div>

        {/* Devotions Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={styles.devotionsGrid}
        >
          {filteredDevotions.map((devotion, index) => (
            <motion.article
              key={devotion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className={`card ${styles.devotionCard}`}
            >
              <div className={styles.cardHeader}>
                <div className={styles.cardMeta}>
                  <div className={styles.metaItem}>
                    <Calendar size={14} />
                    <span>{formatDate(devotion.date)}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <Clock size={14} />
                    <span>{devotion.duration}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleSaveDevotion(devotion.id)}
                  className={`${styles.saveButton} ${
                    devotion.isSaved ? styles.saved : ''
                  }`}
                >
                  <Bookmark size={16} fill={devotion.isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className={styles.cardContent}>
                <h2 className={styles.devotionTitle}>{devotion.title}</h2>
                <div className={styles.scripture}>
                  <BookOpen size={16} />
                  <span>{devotion.scripture}</span>
                </div>
                <p className={styles.devotionContent}>{devotion.content}</p>
              </div>

              <div className={styles.cardFooter}>
                <div className={styles.author}>
                  <User size={14} />
                  <span>{devotion.author}</span>
                </div>
                <div className={styles.actions}>
                  <button
                    onClick={() => handleLikeDevotion(devotion.id)}
                    className={styles.actionButton}
                  >
                    <Heart size={16} />
                    <span>{devotion.likes}</span>
                  </button>
                  <button className={styles.actionButton}>
                    <Share size={16} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>

        {/* Daily Devotion Highlight */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={styles.dailyHighlight}
        >
          <div className={styles.highlightContent}>
            <div className={styles.highlightBadge}>Today's Devotion</div>
            <h2 className={styles.highlightTitle}>God's Perfect Timing</h2>
            <div className={styles.highlightScripture}>
              <BookOpen size={20} />
              <span>Ecclesiastes 3:1</span>
            </div>
            <p className={styles.highlightText}>
              "There is a time for everything, and a season for every activity under the heavens."
              Remember that God's timing is always perfect. Even when we don't understand the delays
              or the waiting periods, we can trust that He is working everything together for our good.
            </p>
            <div className={styles.highlightActions}>
              <button className={`btn btn-primary ${styles.readButton}`}>
                Read Full Devotion
              </button>
              <button className={styles.shareButton}>
                <Share size={16} />
                Share
              </button>
            </div>
          </div>
          <div className={styles.highlightImage}>
            <div className={styles.imagePlaceholder}>🌅</div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Devotions;