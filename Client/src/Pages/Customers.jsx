import React, { useState } from "react";
import "./Customers.css";

function Customers() {
  const [search, setSearch] = useState("");

  return (
    <div id="customers" className="customers-page">

      <div className="card">

        {/* Header */}
        <div className="card-header">

          <h2>Customer Management</h2>

          <div className="customer-search">

            <input
              type="text"
              id="customerSearch"
              placeholder="🔍 Search by name, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>


        {/* Customers Table */}
        <div className="customers-table-container">

          <table>

            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Address</th>
                <th>Total Bookings</th>
                <th>Documents</th>
                <th>Actions</th>
              </tr>
            </thead>


            <tbody id="customersTable">

              <tr>
                <td
                  colSpan="7"
                  className="empty-customers"
                >
                  No customers yet
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Customers;