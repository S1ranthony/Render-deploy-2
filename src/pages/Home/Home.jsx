// src/pages/Home/Home.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Play, 
  BookOpen, 
  Heart, 
  Calendar,
  ArrowRight,
  Users,
  MessageCircle,
  Star,
  Clock,
  Video,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  X,
  Church,
  Eye,
  Target,
  Activity,
  School,
  HandHeart,
  Award,
  Book,
  DollarSign as DollarIcon,
  Globe,
  Users as TeamIcon
} from 'lucide-react';
import styles from './Home.module.css';

const Home = () => {
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Social media links
  const socialLinks = [
    {
      name: 'TikTok',
      icon: '▶️',
      url: 'https://www.tiktok.com/@platform.of.faith.kairos?is_from_webapp=1&sender_device=pc',
      color: styles.socialBlack
    },
    {
      name: 'Instagram',
      icon: '📷',
      url: 'https://www.instagram.com/platformoffaitharevivalfamily/',
      color: styles.socialPink
    },
    {
      name: 'YouTube',
      icon: '▶️',
      url: 'https://www.youtube.com/@PlatformofFaithaRevivalFamily',
      color: styles.socialRed
    },
    {
      name: 'Telegram',
      icon: '📱',
      url: 'https://t.me/platformoffaith',
      color: styles.socialTeal
    }
  ];

  // Update hero slides with Explore More button that opens modal
  const heroSlides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1544830291-d7b56b16b8f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      title: "Jesus Christ Is Lord Online Church",
      subtitle: "Your digital sanctuary for spiritual growth",
      cta: "Explore More",
      action: () => setShowAboutModal(true)
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      title: "Join Our Community", 
      subtitle: "Connect with believers worldwide",
      cta: "Connect Now",
      link: "/community"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      title: "Live Worship",
      subtitle: "Experience powerful worship services",
      cta: "Watch Live", 
      link: "/live"
    }
  ];

  // Church Information Data
  const churchInfo = {
    background: {
      title: "Our Background",
      icon: <Church size={24} />,
      content: [
        "Founded in 2020 as a counseling group in February",
        "Transformed into an online church in March 2020",
        "A unique digital ministry set apart from traditional online churches"
      ],
      uniqueness: {
        title: "What Sets Us Apart",
        points: [
          "No sending posters on church",
          "No forwarding audio recordings or videos on church",
          "No commenting during sermons - all comments are done after",
          "No stickers or links on church",
          "A church with actions - not just preaching but acting on the Word"
        ]
      }
    },
    vision: {
      title: "Vision",
      icon: <Eye size={24} />,
      verse: "Mark 16:15-16",
      verseText: "Go into all the world and preach the gospel to every creature. He who believes and is baptized will be saved; but he who does not believe will be condemned.",
      content: "To step out of our comfort zone by preaching the gospel to all nations and nurturing the spiritual growth of many."
    },
    mission: {
      title: "Mission",
      icon: <Target size={24} />,
      content: "Create a Christ-centered impact in people's lives that will never be forgotten."
    },
    founders: {
      title: "Founders",
      icon: <TeamIcon size={24} />,
      people: [
        {
          name: "Mr. Sebidde Kiryowa",
          role: "Co-Founder"
        },
        {
          name: "Mrs. Maureen Kiryowa", 
          role: "Co-Founder"
        }
      ]
    },
    activities: {
      title: "Ministry Activities",
      icon: <Activity size={24} />,
      items: [
        { icon: <School size={18} />, text: "Paying school fees for the disadvantaged" },
        { icon: <Book size={18} />, text: "Encouraging members to attend Bible college" },
        { icon: <HandHeart size={18} />, text: "Visiting the sick" },
        { icon: <Award size={18} />, text: "Supporting members with food on Christmas and Easter" },
        { icon: <MessageCircle size={18} />, text: "Providing spiritual support through counseling" },
        { icon: <Church size={18} />, text: "Making physical Church visits for online members" },
        { icon: <Users size={18} />, text: "Organizing physical meet and greet events" },
        { icon: <DollarIcon size={18} />, text: "Operating a SACCO for members' personal development" }
      ]
    },
    management: {
      title: "Church Leadership",
      icon: <Users size={24} />,
      team: [
        { name: "Mrs. Opolot Molly", role: "Church Elder" },
        { name: "Ms. Namirembe Blessed Mercy", role: "Administrator" },
        { name: "Ms. Joan Kikobye", role: "Administration Staff" },
        { name: "Ms. Naome Stella", role: "Administration Staff" },
        { name: "Ms. Evas Kyalingabira", role: "Administration Staff" },
        { name: "Bro. Okumu", role: "Administration Staff" }
      ]
    },
    missionStatement: {
      title: "Mission Statement",
      icon: <Globe size={24} />,
      verse: "Matthew 28:19-20",
      content: "To go into the world and make disciples of Christ by providing opportunities to many and encouraging them to use the online platform to preach the gospel to all nations, have a meaningful relationship with God and others, pray for each other, grow in faith together to discover their purpose and make a difference."
    }
  };

  // Auto-rotate hero slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showAboutModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showAboutModal]);

  // Your existing featureCards array remains the same
  const featureCards = [
    // ... keep your existing featureCards array
    {
      id: 1,
      title: "Digital Bible",
      description: "Explore God's Word with our comprehensive digital Bible.",
      icon: <BookOpen className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1544830291-d7b56b16b8f1?w=400&h=300&fit=crop",
      link: "/bible",
      buttonText: "Read Scripture",
      color: styles.cardBlue
    },
    {
      id: 2,
      title: "Live Stream",
      description: "Join our live worship services from anywhere.",
      icon: <Play className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&h=300&fit=crop",
      link: "/live",
      buttonText: "Watch Live",
      color: styles.cardRed
    },
    {
      id: 3,
      title: "Prayer Wall",
      description: "Share your prayer requests and pray for others.",
      icon: <Heart className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop",
      link: "/prayer",
      buttonText: "Pray Together",
      color: styles.cardPink
    },
    {
      id: 4,
      title: "Sermons & Media",
      description: "Access our library of past sermons and teachings.",
      icon: <Video className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
      link: "/media",
      buttonText: "Watch Sermons",
      color: styles.cardIndigo
    },
    {
      id: 5,
      title: "Daily Devotions",
      description: "Start your day with inspiring devotionals.",
      icon: <Star className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?w=400&h=300&fit=crop",
      link: "/devotions",
      buttonText: "Get Inspired",
      color: styles.cardPurple
    },
    {
      id: 6,
      title: "Online Giving",
      description: "Support our ministry through secure online giving.",
      icon: <DollarSign className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=300&fit=crop",
      link: "/giving",
      buttonText: "Give Now",
      color: styles.cardEmerald
    },
    {
      id: 7,
      title: "Church Events",
      description: "Stay connected with our church family.",
      icon: <Calendar className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=300&fit=crop",
      link: "/events",
      buttonText: "Join Events",
      color: styles.cardGreen
    },
    {
      id: 8,
      title: "Community",
      description: "Connect with fellow believers worldwide.",
      icon: <Users className={styles.cardIcon} />,
      image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop",
      link: "/community",
      buttonText: "Connect Now",
      color: styles.cardOrange
    }
  ];

  const bibleVerses = [
    {
      reference: "John 3:16",
      text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
      version: "NIV"
    },
    {
      reference: "Philippians 4:13", 
      text: "I can do all this through him who gives me strength.",
      version: "NIV"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVerseIndex((prev) => (prev + 1) % bibleVerses.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [bibleVerses.length]);

  return (
    <div className={styles.home}>
      {/* About Modal */}
      <AnimatePresence>
        {showAboutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.modalOverlay}
            onClick={() => setShowAboutModal(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                className={styles.closeButton}
                onClick={() => setShowAboutModal(false)}
              >
                <X size={24} />
              </button>
              
              <div className={styles.modalHeader}>
                <h2 className={styles.modalTitle}>About Jesus Christ Is Lord Online Church</h2>
                <p className={styles.modalSubtitle}>
                  Discover our journey, vision, and what makes us unique
                </p>
              </div>

              <div className={styles.modalBody}>
                {/* Scrollable Content */}
                <div className={styles.modalScrollContent}>
                  
                  {/* Background Section */}
                  <div className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionIcon}>
                        {churchInfo.background.icon}
                      </div>
                      <h3>{churchInfo.background.title}</h3>
                    </div>
                    <div className={styles.sectionContent}>
                      <ul className={styles.infoList}>
                        {churchInfo.background.content.map((item, index) => (
                          <li key={index} className={styles.infoItem}>
                            <span className={styles.bullet}>•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                      
                      <div className={styles.uniquenessSection}>
                        <h4>{churchInfo.background.uniqueness.title}</h4>
                        <div className={styles.uniquenessList}>
                          {churchInfo.background.uniqueness.points.map((point, index) => (
                            <div key={index} className={styles.uniquenessItem}>
                              <div className={styles.checkIcon}>✓</div>
                              <span>{point}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vision & Mission Grid */}
                  <div className={styles.visionMissionGrid}>
                    <div className={styles.visionCard}>
                      <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                          {churchInfo.vision.icon}
                        </div>
                        <h3>{churchInfo.vision.title}</h3>
                      </div>
                      <div className={styles.verseRef}>
                        {churchInfo.vision.verse}
                      </div>
                      <blockquote className={styles.verse}>
                        "{churchInfo.vision.verseText}"
                      </blockquote>
                      <p className={styles.sectionText}>
                        {churchInfo.vision.content}
                      </p>
                    </div>

                    <div className={styles.missionCard}>
                      <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                          {churchInfo.mission.icon}
                        </div>
                        <h3>{churchInfo.mission.title}</h3>
                      </div>
                      <p className={styles.sectionText}>
                        {churchInfo.mission.content}
                      </p>
                    </div>
                  </div>

                  {/* Founders */}
                  <div className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionIcon}>
                        {churchInfo.founders.icon}
                      </div>
                      <h3>{churchInfo.founders.title}</h3>
                    </div>
                    <div className={styles.foundersGrid}>
                      {churchInfo.founders.people.map((person, index) => (
                        <div key={index} className={styles.founderCard}>
                          <div className={styles.avatar}>
                            {person.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className={styles.founderInfo}>
                            <h4>{person.name}</h4>
                            <p>{person.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Activities */}
                  <div className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionIcon}>
                        {churchInfo.activities.icon}
                      </div>
                      <h3>{churchInfo.activities.title}</h3>
                    </div>
                    <div className={styles.activitiesGrid}>
                      {churchInfo.activities.items.map((activity, index) => (
                        <div key={index} className={styles.activityItem}>
                          <div className={styles.activityIcon}>
                            {activity.icon}
                          </div>
                          <span>{activity.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Leadership */}
                  <div className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionIcon}>
                        {churchInfo.management.icon}
                      </div>
                      <h3>{churchInfo.management.title}</h3>
                    </div>
                    <div className={styles.leadershipList}>
                      {churchInfo.management.team.map((member, index) => (
                        <div key={index} className={styles.leaderCard}>
                          <div className={styles.leaderAvatar}>
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className={styles.leaderInfo}>
                            <h4>{member.name}</h4>
                            <p>{member.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mission Statement */}
                  <div className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <div className={styles.sectionIcon}>
                        {churchInfo.missionStatement.icon}
                      </div>
                      <h3>{churchInfo.missionStatement.title}</h3>
                    </div>
                    <div className={styles.verseRef}>
                      {churchInfo.missionStatement.verse}
                    </div>
                    <p className={styles.missionStatement}>
                      {churchInfo.missionStatement.content}
                    </p>
                  </div>

                  {/* CTA at bottom */}
                  <div className={styles.modalCta}>
                    <button 
                      className={styles.joinButton}
                      onClick={() => {
                        setShowAboutModal(false);
                        // You can navigate to community page here if needed
                      }}
                    >
                      Join Our Community
                    </button>
                    <button 
                      className={styles.closeModalButton}
                      onClick={() => setShowAboutModal(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIMPLE HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroCarousel}>
          {heroSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`${styles.heroSlide} ${
                index === currentSlide ? styles.active : ''
              }`}
            >
              <img 
                src={slide.image}
                alt={slide.title}
                className={styles.heroImage}
              />
              <div className={styles.heroOverlay}></div>
              
              <div className={styles.slideContent}>
                <h1 className={styles.heroTitle}>
                  {slide.title}
                </h1>
                <p className={styles.heroSubtitle}>
                  {slide.subtitle}
                </p>
                {slide.action ? (
                  <button onClick={slide.action} className={styles.heroCta}>
                    {slide.cta}
                    <ArrowRight size={18} />
                  </button>
                ) : (
                  <Link to={slide.link} className={styles.heroCta}>
                    {slide.cta}
                    <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            </div>
          ))}
          
          <button className={styles.carouselPrev} onClick={prevSlide}>
            <ChevronLeft size={20} />
          </button>
          <button className={styles.carouselNext} onClick={nextSlide}>
            <ChevronRight size={20} />
          </button>
          
          <div className={styles.carouselIndicators}>
            {heroSlides.map((_, index) => (
              <button
                key={index}
                className={`${styles.indicator} ${
                  index === currentSlide ? styles.active : ''
                }`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.featuresSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Explore Our Platform</h2>
            <p className={styles.sectionDescription}>
              Discover features to nurture your faith and connect with community
            </p>
          </div>

          <div className={styles.featuresGrid}>
            {featureCards.map((card) => (
              <div key={card.id} className={`${styles.featureCard} ${card.color}`}>
                <div className={styles.cardImage}>
                  <img src={card.image} alt={card.title} />
                  <div className={styles.cardIconContainer}>
                    {card.icon}
                  </div>
                </div>
                
                <div className={styles.cardContent}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <p className={styles.cardDescription}>{card.description}</p>
                  <Link to={card.link} className={styles.cardButton}>
                    <span>{card.buttonText}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verse Section */}
      <section className={styles.verseSection}>
        <div className={styles.verseContainer}>
          <div className={styles.verseContent}>
            <div className={styles.verseHeader}>
              <Clock size={18} />
              <h3 className={styles.verseTitle}>Verse of the Day</h3>
            </div>
            <blockquote className={styles.verseText}>
              "{bibleVerses[currentVerseIndex].text}"
            </blockquote>
            <cite className={styles.verseReference}>
              — {bibleVerses[currentVerseIndex].reference} ({bibleVerses[currentVerseIndex].version})
            </cite>
          </div>
        </div>
      </section>

      {/* Connect Section with Real Links */}
      <section className={styles.connectSection}>
        <div className={styles.container}>
          <div className={styles.connectGrid}>
            <div className={styles.connectCard}>
              <div className={styles.connectHeader}>
                <Users size={28} />
                <h3 className={styles.connectTitle}>Connect With Us</h3>
              </div>
              <p className={styles.connectDescription}>
                Stay connected through our social media channels and join our growing community.
              </p>
              <div className={styles.socialChannels}>
                {socialLinks.map((social) => (
                  <a 
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialChannel} ${social.color}`}
                  >
                    <span className={styles.socialIcon}>{social.icon}</span>
                    <span className={styles.socialName}>{social.name}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className={styles.supportCard}>
              <div className={styles.supportHeader}>
                <MessageCircle size={28} />
                <h3 className={styles.supportTitle}>Quick Support</h3>
              </div>
              <p className={styles.supportDescription}>
                Need help? Our support team is here for you. Reach out for prayer, counseling, or assistance.
              </p>
              <div className={styles.supportActions}>
                <Link to="/help" className={styles.supportButton}>Get Help</Link>
                <Link to="/contact" className={styles.supportSecondary}>Contact Us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;