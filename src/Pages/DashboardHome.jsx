import React from "react";
import "./DashboardHome.css";

function DashboardHome() {
  return (
    <div id="dashboard" className="content-section active">

      <div className="stats-grid">

        {/* Total Rooms */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Total Rooms</h3>
            <div className="number" id="totalRooms">
              10
            </div>
          </div>

          <div className="stat-icon blue">
            🛏️
          </div>
        </div>


        {/* Available Rooms */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Available Rooms</h3>
            <div className="number" id="availableCount">
              10
            </div>
          </div>

          <div className="stat-icon green">
            ✓
          </div>
        </div>


        {/* Total Bookings */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Total Bookings</h3>
            <div className="number" id="bookingCount">
              0
            </div>
          </div>

          <div className="stat-icon orange">
            📅
          </div>
        </div>


        {/* Advance Bookings */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Advance Bookings</h3>
            <div className="number" id="advanceBookings">
              0
            </div>
          </div>

          <div className="stat-icon blue">
            📋
          </div>
        </div>


        {/* Revenue Today */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Revenue Today</h3>
            <div className="number" id="revenueToday">
              ₹0
            </div>
          </div>

          <div className="stat-icon red">
            💰
          </div>
        </div>


        {/* Pending Amount */}
        <div className="stat-card">
          <div className="stat-info">
            <h3>Pending Amount</h3>

            <div
              className="number"
              id="pendingAmount"
              style={{ color: "#e74c3c" }}
            >
              ₹0
            </div>
          </div>

          <div className="stat-icon red">
            ⚠️
          </div>
        </div>

      </div>


      {/* Recent Bookings */}
      <div className="card">

        <div className="card-header">
          <h2>Recent Bookings</h2>
        </div>

        <div id="recentBookingsTable">
          <p
            style={{
              textAlign: "center",
              color: "#7f8c8d",
              padding: "30px",
            }}
          >
            No bookings yet. Create your first booking!
          </p>
        </div>

      </div>

    </div>
  );
}

export default DashboardHome;