// src/pages/Settings/Settings.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Shield, Moon, Globe, Download, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Settings.module.css';

const Settings = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    firstName: userProfile?.firstName || '',
    lastName: userProfile?.lastName || '',
    email: currentUser?.email || '',
    phone: '',
    bio: ''
  });
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    weeklyUpdates: true,
    prayerReminders: true,
    eventReminders: true
  });
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    showOnlineStatus: true,
    allowMessages: true,
    showAttendance: false
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'privacy', label: 'Privacy', icon: <Shield size={18} /> },
    { id: 'appearance', label: 'Appearance', icon: <Moon size={18} /> },
    { id: 'language', label: 'Language', icon: <Globe size={18} /> }
  ];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    // Save profile logic
    console.log('Saving profile:', formData);
  };

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePrivacyChange = (key) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const exportData = () => {
    // Export user data logic
    console.log('Exporting user data');
  };

  const deleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // Delete account logic
      console.log('Deleting account');
    }
  };

  return (
    <div className={styles.settings}>
      <div className={styles.container}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>
            Manage your account preferences and settings
          </p>
        </motion.div>

        <div className={styles.settingsLayout}>
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className={styles.sidebar}
          >
            <div className={styles.tabs}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${styles.tab} ${
                    activeTab === tab.id ? styles.tabActive : ''
                  }`}
                >
                  <span className={styles.tabIcon}>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className={styles.sidebarFooter}>
              <button onClick={exportData} className={styles.exportButton}>
                <Download size={16} />
                Export Data
              </button>
              <button onClick={logout} className={styles.logoutButton}>
                Sign Out
              </button>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={styles.content}
          >
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className={styles.tabContent}>
                <h2 className={styles.tabTitle}>Profile Settings</h2>
                <form onSubmit={handleSaveProfile} className={styles.profileForm}>
                  <div className={styles.avatarSection}>
                    <div className={styles.avatar}>
                      {userProfile?.firstName?.[0] || 'U'}
                    </div>
                    <div className={styles.avatarActions}>
                      <button type="button" className={styles.uploadButton}>
                        <Upload size={16} />
                        Upload Photo
                      </button>
                      <button type="button" className={styles.removeButton}>
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>First Name</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Last Name</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Bio</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell us about yourself..."
                      rows={4}
                    />
                  </div>

                  <div className={styles.formActions}>
                    <button type="submit" className={styles.saveButton}>
                      Save Changes
                    </button>
                    <button type="button" className={styles.cancelButton}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className={styles.tabContent}>
                <h2 className={styles.tabTitle}>Notification Preferences</h2>
                <div className={styles.notificationsList}>
                  <div className={styles.notificationSection}>
                    <h3>General Notifications</h3>
                    {Object.entries(notifications).map(([key, value]) => (
                      <div key={key} className={styles.notificationItem}>
                        <div className={styles.notificationInfo}>
                          <span className={styles.notificationLabel}>
                            {key.split(/(?=[A-Z])/).join(' ')}
                          </span>
                          <span className={styles.notificationDescription}>
                            Receive notifications about {key.toLowerCase().replace(/([A-Z])/g, ' $1')}
                          </span>
                        </div>
                        <label className={styles.switch}>
                          <input
                            type="checkbox"
                            checked={value}
                            onChange={() => handleNotificationChange(key)}
                          />
                          <span className={styles.slider}></span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className={styles.tabContent}>
                <h2 className={styles.tabTitle}>Privacy Settings</h2>
                <div className={styles.privacyList}>
                  {Object.entries(privacy).map(([key, value]) => (
                    <div key={key} className={styles.privacyItem}>
                      <div className={styles.privacyInfo}>
                        <span className={styles.privacyLabel}>
                          {key.split(/(?=[A-Z])/).join(' ')}
                        </span>
                        <span className={styles.privacyDescription}>
                          {key === 'profileVisible' && 'Allow others to see your profile'}
                          {key === 'showOnlineStatus' && 'Show when you are online'}
                          {key === 'allowMessages' && 'Allow others to send you messages'}
                          {key === 'showAttendance' && 'Show your event attendance to others'}
                        </span>
                      </div>
                      <label className={styles.switch}>
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={() => handlePrivacyChange(key)}
                        />
                        <span className={styles.slider}></span>
                      </label>
                    </div>
                  ))}
                </div>

                <div className={styles.dangerZone}>
                  <h3>Danger Zone</h3>
                  <div className={styles.dangerActions}>
                    <button onClick={deleteAccount} className={styles.deleteButton}>
                      Delete Account
                    </button>
                    <p>Permanently delete your account and all associated data</p>
                  </div>
                </div>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div className={styles.tabContent}>
                <h2 className={styles.tabTitle}>Appearance</h2>
                <div className={styles.themeOptions}>
                  <h3>Theme</h3>
                  <div className={styles.themeGrid}>
                    <button className={styles.themeOption}>
                      <div className={styles.themePreviewLight}></div>
                      <span>Light</span>
                    </button>
                    <button className={styles.themeOption}>
                      <div className={styles.themePreviewDark}></div>
                      <span>Dark</span>
                    </button>
                    <button className={styles.themeOption}>
                      <div className={styles.themePreviewAuto}></div>
                      <span>Auto</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Language Tab */}
            {activeTab === 'language' && (
              <div className={styles.tabContent}>
                <h2 className={styles.tabTitle}>Language & Region</h2>
                <div className={styles.languageOptions}>
                  <div className={styles.formGroup}>
                    <label>Language</label>
                    <select defaultValue="en">
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Time Zone</label>
                    <select defaultValue="auto">
                      <option value="auto">Auto-detect</option>
                      <option value="est">Eastern Time</option>
                      <option value="cst">Central Time</option>
                      <option value="pst">Pacific Time</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Date Format</label>
                    <select defaultValue="mm/dd/yyyy">
                      <option value="mm/dd/yyyy">MM/DD/YYYY</option>
                      <option value="dd/mm/yyyy">DD/MM/YYYY</option>
                      <option value="yyyy-mm-dd">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Settings;