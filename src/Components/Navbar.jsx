import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <div className="sticky top-0 z-50 w-full px-4 pt-3">
      <div className="max-w-7xl mx-auto bg-base-100/90 backdrop-blur-md border border-base-200 shadow-md rounded-2xl px-4 py-2 flex items-center justify-between">
        
        {/* LEFT: Logo & Mobile Toggle */}
        <div className="flex items-center gap-2">
          {/* Mobile Menu Dropdown */}
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-circle btn-sm"
              aria-label="Open Mobile Menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h7"
                />
              </svg>
            </div>
            <ul
              tabIndex={0}
              className="menu menu-md dropdown-content mt-3 z-[1] p-3 shadow-xl bg-base-100 rounded-2xl w-56 border border-base-200 space-y-1"
            >
              <li>
              <Link to="/register" className="font-medium">
                  Hotel Registration
                </Link>
              </li>
              <li>
               <Link to="/dashboard" className="font-medium">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-orange-500 flex items-center justify-center text-white shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="hidden sm:inline bg-gradient-to-r from-teal-600 to-orange-500 bg-clip-text text-transparent font-extrabold text-xl">
              Hotel Management
            </span>
          </a>
        </div>

        {/* CENTER: Navigation Links (Desktop) */}
        <div className="hidden lg:flex items-center">
          <ul className="flex items-center gap-1 bg-base-200/60 p-1 rounded-full border border-base-300/40">
            <li>
              <Link
                to="/register"
                className="font-medium text-sm px-5 py-2 rounded-full hover:bg-base-100 transition-all block"
              >
                Hotel Registration
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard"
                className="font-medium text-sm px-5 py-2 rounded-full hover:bg-base-100 transition-all block"
              >
                Dashboard
              </Link>
            </li>
          </ul>
        </div>

        {/* RIGHT: Dark / Light Mode Toggle */}
        <div className="flex items-center">
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-circle btn-sm hover:bg-base-200 transition-colors"
            aria-label="Toggle Theme"
          >
            {isDark ? (
              /* Sun Icon */
              <svg className="w-5 h-5 text-amber-400 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="M5.64,17.05L4.22,18.46L5.64,19.88L7.05,18.46L5.64,17.05M12,3E-1A9,9 0 0,0 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12A9,9 0 0,0 12,3M12,19A7,7 0 0,1 5,12A7,7 0 0,1 12,5A7,7 0 0,1 19,12A7,7 0 0,1 12,19M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M18.36,17.05L16.95,18.46L18.36,19.88L19.78,18.46L18.36,17.05M12,1A1,1 0 0,0 11,2V4A1,1 0 0,0 12,5A1,1 0 0,0 13,4V2A1,1 0 0,0 12,1M4,11H2A1,1 0 0,0 1,12A1,1 0 0,0 2,13H4A1,1 0 0,0 5,12A1,1 0 0,0 4,11M22,11H20A1,1 0 0,0 19,12A1,1 0 0,0 20,13H22A1,1 0 0,0 23,12A1,1 0 0,0 22,11M12,20A1,1 0 0,0 11,21V23A1,1 0 0,0 12,24A1,1 0 0,0 13,23V21A1,1 0 0,0 12,20M5.64,6.95L7.05,5.54L5.64,4.12L4.22,5.54L5.64,6.95M18.36,6.95L19.78,5.54L18.36,4.12L16.95,5.54L18.36,6.95Z" />
              </svg>
            ) : (
              /* Moon Icon */
              <svg className="w-5 h-5 text-slate-700 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,0,0,3.5,10.28,10.1,10.1,0,0,0,13.62,20.4,9.88,9.88,0,0,0,21.36,14.8,1,1,0,0,0,21.64,13Z" />
              </svg>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Navbar;