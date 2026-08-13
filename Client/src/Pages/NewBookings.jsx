import React from "react";
import "./NewBookings.css";

function NewBookings() {
  return (
    <div id="booking" className="content-section">

      <div className="card">

        <div className="card-header">
          <h2>📝 Room Booking Form</h2>
        </div>

        <form id="bookingForm">

          {/* Customer Information */}
          <div className="form-row">

            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                id="cust1"
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="form-group">
              <label>Mobile Number *</label>
              <input
                type="text"
                id="mobile1"
                placeholder="Enter mobile number"
                required
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                id="address"
                placeholder="Enter address"
              />
            </div>

            <div className="form-group">
              <label>Sr. Number</label>
              <input
                type="text"
                id="srNumber"
                placeholder="Enter serial number"
              />
            </div>

          </div>


          {/* Check-in Information */}
          <div className="form-row">

            <div className="form-group">
              <label>No. of Persons *</label>
              <input
                type="number"
                id="numPersons"
                min="1"
                defaultValue="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Check-in Date *</label>
              <input
                type="date"
                id="checkInDate"
                required
              />
            </div>

            <div className="form-group">
              <label>Check-in Time</label>
              <input
                type="time"
                id="checkInTime"
              />
            </div>

            <div className="form-group">
              <label>Check-out Date *</label>
              <input
                type="date"
                id="checkOutDate"
                required
              />
            </div>

          </div>


          {/* Payment & Room Amount */}
          <div className="form-row">

            <div className="form-group">
              <label>
                Number of Nights *
                <small className="editable-label">
                  (Editable)
                </small>
              </label>

              <input
                type="number"
                id="numNights"
                min="1"
                defaultValue="1"
                placeholder="Enter nights"
                required
              />
            </div>


            <div className="form-group">
              <label>
                Room Amount Per Night *
                <small className="rate-label">
                  (Per Night Rate)
                </small>
              </label>

              <input
                type="number"
                id="roomAmount"
                placeholder="Enter per night amount"
                required
              />
            </div>


            <div className="form-group">
              <label>Additional Amount (if any)</label>

              <input
                type="number"
                id="additionalAmount"
                defaultValue="0"
                placeholder="Enter amount"
              />
            </div>


            <div className="form-group">
              <label>Payment Mode *</label>

              <select id="paymentMode" required>
                <option value="">Select</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </div>

          </div>


          {/* Advance Payment */}
          <div className="form-group single-field">
            <label>Advance Payment *</label>

            <input
              type="number"
              id="advancePayment"
              placeholder="Enter advance payment"
              required
            />
          </div>


          {/* Note */}
          <div className="form-group">
            <label>Note</label>

            <textarea
              id="note"
              rows="3"
              placeholder="Add any additional note..."
            ></textarea>
          </div>


          {/* Room Selection */}
          <h3 className="section-title">
            Select Room(s) *
          </h3>


          {/* Selected Rooms */}
          <div className="selected-rooms">
            <strong>🔹 Selected Rooms:</strong>

            <span
              id="selectedRoomsList"
              className="selected-rooms-list"
            >
              None
            </span>
          </div>


          {/* First Floor */}
          <div className="floor-section">

            <div className="floor-title">
              First Floor
            </div>

            <div
              className="room-selector"
              id="firstFloor"
            ></div>

          </div>


          {/* Second Floor */}
          <div className="floor-section">

            <div className="floor-title">
              Second Floor
            </div>

            <div
              className="room-selector"
              id="secondFloor"
            ></div>

          </div>


          {/* Third Floor */}
          <div className="floor-section">

            <div className="floor-title">
              Third Floor
            </div>

            <div
              className="room-selector"
              id="thirdFloor"
            ></div>

          </div>


          {/* Document Upload */}
          <div className="documents-section">

            <h3 className="section-title">
              Customer Documents
            </h3>

            <div
              id="docsContainer"
              className="docs-container"
            ></div>

          </div>


          {/* Submit */}
          <div className="booking-submit">

            <button
              type="submit"
              className="btn btn-success"
            >
              ✅ Create Booking & Generate Invoice
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default NewBookings;