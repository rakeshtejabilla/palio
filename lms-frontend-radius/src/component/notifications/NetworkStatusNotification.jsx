import { useContext, useEffect, useState } from 'react';
import { NetworkStatusContext } from '../../context/NetworkStatusContext';
import './NetworkStatusNotification.css';

const NetworkStatusNotification = () => {
  const { isOnline } = useContext(NetworkStatusContext); // Use context
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    setShowNotification(true); // Show notification when status changes
    const timer = setTimeout(() => setShowNotification(false), 3000);
    return () => clearTimeout(timer);
  }, [isOnline]); // Trigger on `isOnline` change

  return (
    showNotification && (
      <div className={`network-status ${isOnline ? 'online' : 'offline'}`}>
        {isOnline ? 'You are online' : 'You are offline'}
      </div>
    )
  );
};

export default NetworkStatusNotification;