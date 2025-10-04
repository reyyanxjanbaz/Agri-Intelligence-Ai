import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = 24, message = 'Loading...', className = '' }) => {
  return (
    <div className={`loading-container ${className}`}>
      <Loader2 size={size} className="loading-spinner" />
      {message && <span className="loading-message">{message}</span>}
    </div>
  );
};

const LoadingCard = ({ height = '200px', message = 'Loading...' }) => {
  return (
    <div className="card loading-card" style={{ minHeight: height }}>
      <LoadingSpinner message={message} />
    </div>
  );
};

const LoadingDots = ({ className = '' }) => {
  return (
    <div className={`loading-dots ${className}`}>
      <span></span>
      <span></span>
      <span></span>
    </div>
  );
};

export { LoadingSpinner, LoadingCard, LoadingDots };
export default LoadingSpinner;