import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <header className="navbar" role="banner">
      <Link to="/" className="navbar__brand">
        <div className="navbar__logo" aria-hidden="true">CS</div>
        <div>
          <div className="navbar__title">
            <span>Cipher</span>SQLStudio
          </div>
          <div className="navbar__subtitle">SQL Learning Platform</div>
        </div>
      </Link>

      <div className="navbar__right">
        <span className="navbar__pill">Beta</span>
      </div>
    </header>
  );
};

export default Navbar;
