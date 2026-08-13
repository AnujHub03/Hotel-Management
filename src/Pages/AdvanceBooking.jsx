import React from "react";
import "./AdvBooking.css";

function AdvanceBooking() {
  return (
    <div id="advanceBooking" className="advance-booking-page">

      {/* Advance Booking Form */}
      <div className="card">

        <div className="card-header">
          <div>
            <h2>📋 Advance Booking (No Room Allocated)</h2>

            <small className="card-subtitle">
              Room will be allocated on check-in date
            </small>
          </div>
        </div>


        <form id="advanceBookingForm">

          {/* Customer Information */}
          <div className="form-row">

            <div className="form-group">
              <label>Customer Name *</label>

              <input
                type="text"
                id="advCustomerName"
                placeholder="Enter customer name"
                required
              />
            </div>


            <div className="form-group">
              <label>Mobile Number *</label>

              <input
                type="tel"
                id="advMobileNumber"
                placeholder="Enter 10 digit mobile number"
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />
            </div>

          </div>


          {/* Person & Check-in */}
          <div className="form-row">

            <div className="form-group">
              <label>No. of Persons *</label>

              <input
                type="number"
                id="advNumPersons"
                min="1"
                defaultValue="1"
                required
              />
            </div>


            <div className="form-group">
              <label>Check-in Date *</label>

              <input
                type="date"
                id="advCheckInDate"
                required
              />
            </div>

          </div>


          {/* Check-in / Check-out */}
          <div className="form-row">

            <div className="form-group">
              <label>Check-in Time</label>

              <input
                type="time"
                id="advCheckInTime"
              />
            </div>


            <div className="form-group">
              <label>Check-out Date *</label>

              <input
                type="date"
                id="advCheckOutDate"
                required
              />
            </div>

          </div>


          {/* Amount Information */}
          <div className="form-row">

            <div className="form-group">
              <label>Estimated Amount *</label>

              <input
                type="number"
                id="advTotalAmount"
                placeholder="Enter estimated amount"
                min="0"
                required
              />
            </div>


            <div className="form-group">
              <label>Advance Amount *</label>

              <input
                type="number"
                id="advAdvanceAmount"
                placeholder="Enter advance amount"
                min="0"
                required
              />
            </div>

          </div>


          {/* Note */}
          <div className="form-group">
            <label>Note</label>

            <textarea
              id="advNote"
              rows="3"
              placeholder="Add any additional note..."
            ></textarea>
          </div>


          {/* Submit */}
          <div className="advance-submit">
            <button
              type="submit"
              className="btn btn-success"
            >
              ✅ Create Advance Booking
            </button>
          </div>

        </form>

      </div>


      {/* Advance Bookings Table */}
      <div className="card advance-bookings-card">

        <div className="card-header">
          <h2>All Advance Bookings</h2>
        </div>


        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Persons</th>
                <th>Amount</th>
                <th>Advance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>


            <tbody id="advanceBookingsTable">

              <tr>
                <td
                  colSpan="10"
                  className="empty-table"
                >
                  No advance bookings yet
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AdvanceBooking;