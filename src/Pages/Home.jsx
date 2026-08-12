import React from 'react';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-base-100 text-base-content antialiased">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Decorative Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Left Content */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                Next-Gen Hotel Management
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Streamline Your Property Operations with{' '}
                <span className="bg-gradient-to-r from-teal-500 to-orange-500 bg-clip-text text-transparent">
                  StayAdmin
                </span>
              </h1>

              <p className="text-lg text-base-content/70 max-w-2xl mx-auto lg:mx-0">
                Register new hotels in minutes, track room availability, manage bookings, and visualize earnings through a unified, high-performance administrative portal.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#hotel-registration"
                  className="btn bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white border-none rounded-xl px-8 shadow-lg shadow-teal-500/20 w-full sm:w-auto"
                >
                  Register Hotel
                </a>
                <a
                  href="#dashboard"
                  className="btn btn-outline border-base-300 hover:bg-base-200 rounded-xl px-8 w-full sm:w-auto"
                >
                  View Dashboard
                </a>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-base-200 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">500+</p>
                  <p className="text-xs text-base-content/60 font-medium">Hotels Onboarded</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-orange-500">99.9%</p>
                  <p className="text-xs text-base-content/60 font-medium">Uptime Guarantee</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">24/7</p>
                  <p className="text-xs text-base-content/60 font-medium">Operations Support</p>
                </div>
              </div>
            </div>

            {/* Hero Right Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none bg-base-100 border border-base-200 p-6 rounded-3xl shadow-2xl space-y-6">
                
                {/* Visual Header */}
                <div className="flex items-center justify-between pb-4 border-b border-base-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold">
                      H
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Grand Royale Hotel</h3>
                      <p className="text-xs text-base-content/60">ID: #HTL-8921</p>
                    </div>
                  </div>
                  <span className="badge badge-success badge-sm text-white">Active</span>
                </div>

                {/* Dashboard Snapshot Mock */}
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-medium text-base-content/70">
                    <span>Occupancy Rate</span>
                    <span className="text-teal-600 dark:text-teal-400 font-bold">84%</span>
                  </div>
                  <div className="w-full bg-base-200 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-teal-500 to-orange-500 h-full w-[84%]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-base-200/50 rounded-2xl border border-base-200">
                    <p className="text-xs text-base-content/60 font-medium">Total Revenue</p>
                    <p className="text-lg font-bold text-base-content">$12,450</p>
                  </div>
                  <div className="p-3 bg-base-200/50 rounded-2xl border border-base-200">
                    <p className="text-xs text-base-content/60 font-medium">Check-ins Today</p>
                    <p className="text-lg font-bold text-base-content">18 Rooms</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section className="py-16 bg-base-200/40 border-y border-base-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Built for modern hoteliers</h2>
            <p className="text-base-content/70 mt-2">Everything you need to control property data, staff actions, and occupancy performance.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Feature 1 */}
            <div className="p-6 bg-base-100 rounded-2xl border border-base-200 shadow-sm hover:shadow-md transition-all flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">Seamless Property Registration</h3>
                <p className="text-sm text-base-content/70">Add new hotels, configure room tiers, amenities, and operational rules in a streamlined step-by-step workflow.</p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-base-100 rounded-2xl border border-base-200 shadow-sm hover:shadow-md transition-all flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">Centralized Administrative Dashboard</h3>
                <p className="text-sm text-base-content/70">Monitor active bookings, total revenue trends, check-in logs, and occupancy statuses real-time across properties.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;