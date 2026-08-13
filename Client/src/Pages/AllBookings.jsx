import React, { useState } from "react";
import "./AllBooking.css";

function AllBookings() {
  const [search, setSearch] = useState("");

  return (
    <div id="bookings" className="all-bookings-page">

      <div className="card">

        {/* Header */}
        <div className="card-header">

          <h2>All Bookings</h2>

          <div className="booking-search">

            <input
              type="text"
              placeholder="🔍 Search by ID, Name, Mobile, Room..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>


        {/* Table */}
        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Nights</th>
                <th>Room Amount</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>


            <tbody id="allBookingsTable">

              <tr>
                <td
                  colSpan="10"
                  className="empty-bookings"
                >
                  No bookings yet
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AllBookings;