// src/components/Layout/Navbar/Navbar.jsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Menu, 
  X, 
  Home, 
  BookOpen, 
  Play, 
  Calendar,
  Heart,
  BookText,
  User
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, userProfile, logout } = useAuth();
  const location = useLocation();

  // Desktop navigation items - Only the specified ones
  const desktopNavItems = [
    { path: '/', label: 'Home', icon: <Home size={18} /> },
    { path: '/bible', label: 'Bible', icon: <BookOpen size={18} /> },
    { path: '/live', label: 'Live Stream', icon: <Play size={18} /> },
    { path: '/events', label: 'Events', icon: <Calendar size={18} /> },
    { path: '/prayer', label: 'Prayer', icon: <Heart size={18} /> },
    { path: '/devotions', label: 'Devotions', icon: <BookText size={18} /> },
  ];

  // Mobile navigation items - All necessary pages
  const mobileNavItems = [
    ...desktopNavItems,
    { path: '/media', label: 'Media', icon: <Play size={18} /> },
    { path: '/community', label: 'Community', icon: <User size={18} /> },
    { path: '/giving', label: 'Giving', icon: <Heart size={18} /> },
    { path: '/settings', label: 'Settings', icon: <User size={18} /> },
    { path: '/help', label: 'Help', icon: <BookOpen size={18} /> },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContainer}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <motion.div
            className={styles.logoIcon}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            ⛪
          </motion.div>
          <div className={styles.logoText}>
            <span className={styles.logoPrimary}>Jesus Christ is Lord</span>
            <span className={styles.logoSecondary}>Online Church</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className={styles.navMenu}>
          {desktopNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles.navLink} ${
                location.pathname === item.path ? styles.navLinkActive : ''
              }`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Section */}
        <div className={styles.authSection}>
          {currentUser ? (
            <div className={styles.userMenu}>
              <div className={styles.userAvatar}>
                {userProfile?.firstName?.[0] || 'U'}
              </div>
              <div className={styles.userDropdown}>
                <span className={styles.userName}>
                  Hi, {userProfile?.firstName || 'User'}
                </span>
                <div className={styles.dropdownMenu}>
                  <Link to="/settings" className={styles.dropdownItem}>
                    Settings
                  </Link>
                  {userProfile?.role === 'admin' && (
                    <Link to="/admin" className={styles.dropdownItem}>
                      Admin
                    </Link>
                  )}
                  <button onClick={handleLogout} className={styles.dropdownItem}>
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/auth" className={styles.authButton}>
              <User size={18} />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className={styles.mobileControls}>
          {currentUser ? (
            <div className={styles.mobileUser}>
              <div className={styles.userAvatar}>
                {userProfile?.firstName?.[0] || 'U'}
              </div>
            </div>
          ) : (
            <Link to="/auth" className={styles.mobileAuthButton}>
              <User size={20} />
            </Link>
          )}
          <button
            className={styles.mobileMenuButton}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className={styles.mobileMenuContent}>
              {/* User Info */}
              {currentUser && (
                <div className={styles.mobileUserInfo}>
                  <div className={styles.mobileUserAvatar}>
                    {userProfile?.firstName?.[0] || 'U'}
                  </div>
                  <div className={styles.mobileUserDetails}>
                    <span className={styles.mobileUserName}>
                      {userProfile?.firstName} {userProfile?.lastName}
                    </span>
                    <span className={styles.mobileUserEmail}>
                      {currentUser.email}
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className={styles.mobileNavLinks}>
                {mobileNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`${styles.mobileNavLink} ${
                      location.pathname === item.path ? styles.mobileNavLinkActive : ''
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className={styles.mobileNavIcon}>{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Auth Section */}
              <div className={styles.mobileAuthSection}>
                {currentUser ? (
                  <>
                    <Link 
                      to="/settings" 
                      className={styles.mobileSettingsLink}
                      onClick={() => setIsOpen(false)}
                    >
                      Settings
                    </Link>
                    {userProfile?.role === 'admin' && (
                      <Link 
                        to="/admin" 
                        className={styles.mobileAdminLink}
                        onClick={() => setIsOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button 
                      onClick={handleLogout} 
                      className={styles.mobileLogoutBtn}
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link 
                    to="/auth" 
                    className={styles.mobileSignInBtn}
                    onClick={() => setIsOpen(false)}
                  >
                    <User size={18} />
                    Sign In / Register
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;