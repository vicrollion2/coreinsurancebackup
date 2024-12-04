import React, { useState, useEffect } from 'react';

const Footer = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const year = new Date().getFullYear();
    setCurrentYear(year); // Set the current year when the component mounts
  }, []);

  return (
    <footer className="content-footer footer bg-footer-theme">
      <div className="container-xxl">
        <div className="footer-container d-flex align-items-center justify-content-between py-4 flex-md-row flex-column">
          <div className="text-body mb-2 mb-md-0">
            © {currentYear},  <span className="text-danger"></span> 
            <a href="https://tedella.tech" target="_blank" rel="noopener noreferrer" className="footer-link">
              Standard Insurance Core Insurance Software
            </a>
          </div>
          <div className="d-none d-lg-inline-block">
            <a
              href="#"
              className="footer-link me-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              License
            </a>
            
            <a
              href="#"
              target="_blank"
              className="footer-link me-4"
              rel="noopener noreferrer"
            >
              Documentation
            </a>
            <a
              href="#"
              target="_blank"
              className="footer-link d-none d-sm-inline-block"
              rel="noopener noreferrer"
            >
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
