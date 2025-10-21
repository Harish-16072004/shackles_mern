import './Loader.css';

const Loader = ({ fullScreen = true }) => {
  if (fullScreen) {
    return (
      <div className="loader-container" role="status" aria-live="polite" aria-busy="true">
        <div className="loader-squid">
          <div className="squid-shapes">
            <div className="shape square"></div>
            <div className="shape circle"></div>
            <div className="shape triangle"></div>
          </div>
          <p className="loader-text">Loading...</p>
        </div>
        <span className="sr-only">Loading content, please wait...</span>
      </div>
    );
  }

  return (
    <div className="loader-inline" role="status" aria-live="polite" aria-busy="true">
      <div className="spinner"></div>
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Loader;
