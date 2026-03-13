// src/pages/Help/Help.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Book, Video, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';
import styles from './Help.module.css';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Topics', icon: '📚' },
    { id: 'getting-started', name: 'Getting Started', icon: '🚀' },
    { id: 'account', name: 'Account & Profile', icon: '👤' },
    { id: 'bible', name: 'Bible Features', icon: '📖' },
    { id: 'media', name: 'Media & Content', icon: '🎬' },
    { id: 'community', name: 'Community', icon: '👥' },
    { id: 'technical', name: 'Technical Help', icon: '🔧' }
  ];

  const faqs = [
    {
      id: 1,
      question: "How do I create an account?",
      answer: "Click on the 'Sign In' button in the top right corner, then select 'Create Account'. Fill in your details and you'll be ready to explore all features.",
      category: 'getting-started'
    },
    {
      id: 2,
      question: "How can I access the Bible?",
      answer: "Navigate to the 'Bible' section from the main menu. You can search for specific verses, browse by book and chapter, or use the daily verse feature.",
      category: 'bible'
    },
    {
      id: 3,
      question: "Can I download sermons for offline viewing?",
      answer: "Yes! In the Media section, look for the download icon next to any sermon or teaching. Downloaded content will be available in your 'Saved' section.",
      category: 'media'
    },
    {
      id: 4,
      question: "How do I join a small group?",
      answer: "Visit the Community section and browse available small groups. You can request to join any group that interests you.",
      category: 'community'
    },
    {
      id: 5,
      question: "Is my prayer request anonymous?",
      answer: "When submitting a prayer request, you can choose to make it anonymous. Otherwise, your name will be displayed with the request.",
      category: 'community'
    },
    {
      id: 6,
      question: "How can I update my profile information?",
      answer: "Go to Settings > Profile to update your personal information, profile picture, and preferences.",
      category: 'account'
    },
    {
      id: 7,
      question: "What should I do if I encounter a technical issue?",
      answer: "Try refreshing the page first. If the issue persists, contact our support team using the form below or email support@platformoffaith.org.",
      category: 'technical'
    },
    {
      id: 8,
      question: "How do I reset my password?",
      answer: "Click 'Forgot Password' on the sign-in page. You'll receive an email with instructions to reset your password.",
      category: 'account'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className={styles.help}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <div className={styles.headerContent}>
            <h1 className={styles.title}>Help & Support</h1>
            <p className={styles.subtitle}>
              Find answers to common questions and get support
            </p>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={styles.searchSection}
        >
          <div className={styles.searchContainer}>
            <Search size={24} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </motion.div>

        <div className={styles.helpLayout}>
          {/* Categories */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={styles.categories}
          >
            <h3 className={styles.categoriesTitle}>Browse Topics</h3>
            <div className={styles.categoriesGrid}>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`${styles.categoryCard} ${
                    activeCategory === category.id ? styles.categoryCardActive : ''
                  }`}
                >
                  <span className={styles.categoryIcon}>{category.icon}</span>
                  <span className={styles.categoryName}>{category.name}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className={styles.mainContent}
          >
            {/* FAQ Section */}
            <section className={styles.faqSection}>
              <h2 className={styles.sectionTitle}>
                Frequently Asked Questions
              </h2>
              <div className={styles.faqList}>
                {filteredFaqs.length > 0 ? (
                  filteredFaqs.map((faq, index) => (
                    <motion.div
                      key={faq.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={styles.faqItem}
                    >
                      <h3 className={styles.faqQuestion}>{faq.question}</h3>
                      <p className={styles.faqAnswer}>{faq.answer}</p>
                    </motion.div>
                  ))
                ) : (
                  <div className={styles.noResults}>
                    <Book size={48} className={styles.noResultsIcon} />
                    <h3>No results found</h3>
                    <p>Try adjusting your search or browse different categories</p>
                  </div>
                )}
              </div>
            </section>

            {/* Contact Section */}
            <section className={styles.contactSection}>
              <h2 className={styles.sectionTitle}>Still Need Help?</h2>
              <div className={styles.contactGrid}>
                <div className={styles.contactCard}>
                  <div className={styles.contactIcon}>
                    <MessageCircle size={24} />
                  </div>
                  <h3>Live Chat</h3>
                  <p>Chat with our support team in real-time</p>
                  <button className={styles.contactButton}>
                    Start Chat
                  </button>
                </div>
                <div className={styles.contactCard}>
                  <div className={styles.contactIcon}>
                    <Mail size={24} />
                  </div>
                  <h3>Email Support</h3>
                  <p>Send us an email and we'll respond within 24 hours</p>
                  <button className={styles.contactButton}>
                    Send Email
                  </button>
                </div>
                <div className={styles.contactCard}>
                  <div className={styles.contactIcon}>
                    <Phone size={24} />
                  </div>
                  <h3>Phone Support</h3>
                  <p>Call us during business hours for immediate assistance</p>
                  <button className={styles.contactButton}>
                    Call Now
                  </button>
                </div>
              </div>
            </section>

            {/* Resources Section */}
            <section className={styles.resourcesSection}>
              <h2 className={styles.sectionTitle}>Additional Resources</h2>
              <div className={styles.resourcesGrid}>
                <div className={styles.resourceCard}>
                  <Video size={32} className={styles.resourceIcon} />
                  <h3>Video Tutorials</h3>
                  <p>Watch step-by-step guides for all platform features</p>
                </div>
                <div className={styles.resourceCard}>
                  <Book size={32} className={styles.resourceIcon} />
                  <h3>User Guide</h3>
                  <p>Comprehensive guide to using Jesus Christ Is Lord Online Church</p>
                </div>
                <div className={styles.resourceCard}>
                  <MessageCircle size={32} className={styles.resourceIcon} />
                  <h3>Community Forum</h3>
                  <p>Get help from other users in our community</p>
                </div>
              </div>
            </section>
          </motion.div>
        </div>

        {/* Quick Support */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={styles.quickSupport}
        >
          <div className={styles.quickSupportContent}>
            <div className={styles.supportInfo}>
              <h2>Quick Support</h2>
              <p>Get in touch with our support team through any of these channels</p>
              <div className={styles.contactMethods}>
                <div className={styles.contactMethod}>
                  <Mail size={20} />
                  <span>support@platformoffaith.org</span>
                </div>
                <div className={styles.contactMethod}>
                  <Phone size={20} />
                  <span>+1 (555) 123-HELP</span>
                </div>
                <div className={styles.contactMethod}>
                  <MapPin size={20} />
                  <span>Mon-Fri 9AM-5PM EST</span>
                </div>
              </div>
            </div>
            <div className={styles.supportForm}>
              <h3>Send us a message</h3>
              <form className={styles.form}>
                <div className={styles.formGroup}>
                  <input type="text" placeholder="Your Name" />
                </div>
                <div className={styles.formGroup}>
                  <input type="email" placeholder="Your Email" />
                </div>
                <div className={styles.formGroup}>
                  <select>
                    <option>General Support</option>
                    <option>Technical Issue</option>
                    <option>Feature Request</option>
                    <option>Account Help</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <textarea placeholder="Describe your issue..." rows={4}></textarea>
                </div>
                <button type="submit" className={styles.submitButton}>
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Help;