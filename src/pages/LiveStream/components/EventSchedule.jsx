// src/pages/LiveStream/components/EventSchedule.jsx
import React from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import styles from '../LiveStream.module.css';

const EventSchedule = ({ events }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'service': return '⛪';
      case 'study': return '📖';
      case 'youth': return '👨‍👩‍👧‍👦';
      default: return '📅';
    }
  };

  return (
    <div className={styles.eventSchedule}>
      <div className={styles.scheduleHeader}>
        <Calendar size={20} />
        <h3>Upcoming Events</h3>
        <button className={styles.notifyButton}>
          <Clock size={16} />
          Notify Me
        </button>
      </div>

      <div className={styles.eventsList}>
        {events.map((event) => (
          <div key={event.id} className={styles.eventCard}>
            <div className={styles.eventIcon}>
              {getEventIcon(event.type)}
            </div>
            <div className={styles.eventContent}>
              <div className={styles.eventHeader}>
                <h4 className={styles.eventTitle}>{event.title}</h4>
                <span className={styles.eventDate}>
                  {formatDate(event.date)}
                </span>
              </div>
              <div className={styles.eventDetails}>
                <div className={styles.eventDetail}>
                  <Clock size={12} />
                  <span>{event.time}</span>
                </div>
                <div className={styles.eventDetail}>
                  <Users size={12} />
                  <span>{event.speaker}</span>
                </div>
              </div>
              <p className={styles.eventDescription}>{event.description}</p>
              <button className={styles.rsvpButton}>
                Set Reminder
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.scheduleFooter}>
        <button className={styles.viewAllButton}>
          View Full Calendar →
        </button>
      </div>
    </div>
  );
};

export default EventSchedule;