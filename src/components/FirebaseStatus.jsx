import React from 'react';
import { useFirebase } from '../context/FirebaseContext';
import { Wifi, WifiOff, AlertCircle, Loader } from 'lucide-react';
import styles from './FirebaseStatus.module.css';

const FirebaseStatus = () => {
  const { user, loading, error, firestoreReady } = useFirebase();

  if (loading) {
    return (
      <div className={styles.status}>
        <Loader size={14} className={styles.spinning} />
        <span>Connecting to Firebase...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${styles.status} ${styles.error}`}>
        <AlertCircle size={14} />
        <span>Firebase Error: {error}</span>
      </div>
    );
  }

  return (
    <div className={styles.status}>
      {firestoreReady ? (
        <Wifi size={14} className={styles.online} />
      ) : (
        <WifiOff size={14} className={styles.offline} />
      )}
      <span>
        Firebase: {firestoreReady ? 'Connected' : 'Disconnected'}
        {user?.isAnonymous && ' (Anonymous)'}
      </span>
    </div>
  );
};

export default FirebaseStatus;