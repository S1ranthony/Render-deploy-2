// src/components/Layout/Footer/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin } from 'lucide-react';
import styles from './Footer.module.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { path: '/', label: 'Home' },
    { path: '/bible', label: 'Bible' },
    { path: '/live', label: 'Live Stream' },
    { path: '/media', label: 'Sermons' },
    { path: '/devotions', label: 'Devotions' },
    { path: '/prayer', label: 'Prayer' }
  ];

  const supportLinks = [
    { path: '/giving', label: 'Online Giving' },
    { path: '/community', label: 'Community' },
    { path: '/events', label: 'Events' },
    { path: '/help', label: 'Help Center' },
    { path: '/settings', label: 'Settings' }
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.footerSections}>
          {/* Brand Section */}
          <div className={styles.brandSection}>
            <div className={styles.logo}>
              <div className={styles.logoIcon}>🙏</div>
              <div className={styles.logoText}>
                <span className={styles.logoPrimary}>Jesus Christ is Lord</span>
                <span className={styles.logoSecondary}>Online Church</span>
              </div>
            </div>
            <p className={styles.mission}>
              Connecting believers worldwide through technology, faith, and community. 
              Building a digital sanctuary for spiritual growth and fellowship.
            </p>
            <div className={styles.contactInfo}>
              <div className={styles.contactItem}>
                <Mail size={16} />
                <span>platformoffaith50@gmail.com</span>
              </div>
              <div className={styles.contactItem}>
                <Phone size={16} />
                <span>+256 706 246933</span>
              </div>
              <div className={styles.contactItem}>
                <MapPin size={16} />
                <span>Digital Ministry Worldwide</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.linksSection}>
            <h4 className={styles.sectionTitle}>Quick Links</h4>
            <ul className={styles.linksList}>
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className={styles.footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className={styles.linksSection}>
            <h4 className={styles.sectionTitle}>Support</h4>
            <ul className={styles.linksList}>
              {supportLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className={styles.footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ministry Info */}
          <div className={styles.infoSection}>
            <h4 className={styles.sectionTitle}>Our Ministry</h4>
            <div className={styles.ministryInfo}>
              <p>
                Jesus Christ Is Lord Online Church is a digital ministry dedicated to spreading 
                the Gospel and building a global community of believers through 
                innovative technology and heartfelt fellowship.
              </p>
              <div className={styles.serviceTimes}>
                <h5>Service Times</h5>
                <p>Sunday: 9:00 AM & 11:00 AM</p>
                <p>Wednesday: 5:00 PM Bible Study</p>
                <p>Saturday: 3:00 PM Fellowship</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={styles.footerBottom}>
          <div className={styles.copyright}>
            <Heart size={16} className={styles.heartIcon} />
            <span>&copy; {currentYear} Jesus Christ Is Lord Online Church. All rights reserved.</span>
          </div>
          <div className={styles.legalLinks}>
            <Link to="/privacy" className={styles.legalLink}>Privacy Policy</Link>
            <Link to="/terms" className={styles.legalLink}>Terms of Service</Link>
            <Link to="/doctrine" className={styles.legalLink}>Our Doctrine</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;