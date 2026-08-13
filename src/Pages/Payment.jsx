import React, { useState } from "react";
import "./Payments.css";

function Payment() {
  const [search, setSearch] = useState("");

  return (
    <div className="payments-page">

      <div className="card">

        <div className="card-header">

          <h2>💳 Payment Records</h2>

          <input
            type="text"
            placeholder="🔍 Search payments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>


        <div className="payments-table-container">

          <table>

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>Customer Name</th>
                <th>Amount</th>
                <th>Payment Mode</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>


            <tbody>

              <tr>
                <td colSpan="8" className="empty-payments">
                  No payments yet
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Payment;