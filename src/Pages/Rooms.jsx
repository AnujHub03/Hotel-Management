import React from "react";

function Rooms() {
  const rooms = [
    {
      number: "101",
      floor: "First Floor",
      type: "Deluxe",
      status: "Available",
      price: "₹2,500",
    },
    {
      number: "102",
      floor: "First Floor",
      type: "Standard",
      status: "Occupied",
      price: "₹1,800",
    },
    {
      number: "103",
      floor: "First Floor",
      type: "Deluxe",
      status: "Available",
      price: "₹2,500",
    },
    {
      number: "201",
      floor: "Second Floor",
      type: "Suite",
      status: "Available",
      price: "₹3,500",
    },
    {
      number: "202",
      floor: "Second Floor",
      type: "Standard",
      status: "Cleaning",
      price: "₹1,800",
    },
    {
      number: "203",
      floor: "Second Floor",
      type: "Deluxe",
      status: "Occupied",
      price: "₹2,500",
    },
    {
      number: "301",
      floor: "Third Floor",
      type: "Suite",
      status: "Available",
      price: "₹3,500",
    },
    {
      number: "302",
      floor: "Third Floor",
      type: "Deluxe",
      status: "Available",
      price: "₹2,500",
    },
  ];

  return (
    <div className="rooms-page">

      <style>{`

        .rooms-page {
          width: 100%;
          height: 100%;
          padding: 25px;
          box-sizing: border-box;
          background: #f7f9fb;
          overflow-y:auto;
        }

        /* Header */

        .rooms-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .rooms-header h1 {
          margin: 0;
          font-size: 24px;
          color: #2c3e50;
        }

        .rooms-header p {
          margin: 6px 0 0;
          color: #7f8c8d;
          font-size: 14px;
        }

        /* Summary */

        .room-summary {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          margin-bottom: 25px;
        }

        .summary-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 18px;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.04);
        }

        .summary-card h3 {
          margin: 0 0 8px;
          font-size: 13px;
          font-weight: 500;
          color: #7f8c8d;
        }

        .summary-number {
          font-size: 26px;
          font-weight: 700;
          color: #2c3e50;
        }

        .summary-card.available .summary-number {
          color: #27ae60;
        }

        .summary-card.occupied .summary-number {
          color: #e74c3c;
        }

        .summary-card.cleaning .summary-number {
          color: #e67e22;
        }

        /* Room Section */

        .floor-section {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          margin-bottom: 20px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.04);
        }

        .floor-header {
          padding: 18px 20px;
          border-bottom: 1px solid #eeeeee;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .floor-header h2 {
          margin: 0;
          font-size: 17px;
          color: #2c3e50;
        }

        .floor-header span {
          font-size: 13px;
          color: #7f8c8d;
        }

        /* Room Grid */

        .rooms-grid {
          padding: 20px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        /* Room Card */

        .room-card {
          border: 1px solid #e1e5e9;
          border-radius: 10px;
          padding: 18px;
          background: #ffffff;
          transition: all 0.2s ease;
        }

        .room-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.07);
        }

        .room-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .room-number {
          font-size: 20px;
          font-weight: 700;
          color: #2c3e50;
        }

        .room-status {
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
        }

        .room-status.available {
          background: #e8f5e9;
          color: #27ae60;
        }

        .room-status.occupied {
          background: #ffebee;
          color: #e74c3c;
        }

        .room-status.cleaning {
          background: #fff3e0;
          color: #e67e22;
        }

        .room-info {
          margin-bottom: 15px;
        }

        .room-info p {
          margin: 6px 0;
          font-size: 13px;
          color: #7f8c8d;
        }

        .room-info strong {
          color: #34495e;
        }

        .room-price {
          font-size: 15px;
          font-weight: 600;
          color: #2c3e50;
        }

        /* Room Button */

        .room-action {
          width: 100%;
          padding: 9px;
          border: 1px solid #d9dee5;
          border-radius: 6px;
          background: #ffffff;
          color: #34495e;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .room-action:hover {
          background: #f5f7f9;
        }

        .room-action.book {
          background: #3498db;
          color: #ffffff;
          border-color: #3498db;
        }

        .room-action.book:hover {
          background: #2980b9;
        }

        /* Responsive */

        @media (max-width: 1100px) {
          .room-summary {
            grid-template-columns: repeat(2, 1fr);
          }

          .rooms-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 750px) {
          .rooms-page {
            padding: 15px;
          }

          .room-summary {
            grid-template-columns: 1fr 1fr;
          }

          .rooms-grid {
            grid-template-columns: repeat(2, 1fr);
            padding: 15px;
          }
        }

        @media (max-width: 500px) {
          .room-summary {
            grid-template-columns: 1fr;
          }

          .rooms-grid {
            grid-template-columns: 1fr;
          }
        }

      `}</style>


      {/* Page Header */}

      <div className="rooms-header">
        <div>
          <h1>Room Status</h1>
          <p>Manage and monitor all hotel rooms</p>
        </div>
      </div>


      {/* Summary */}

      <div className="room-summary">

        <div className="summary-card">
          <h3>Total Rooms</h3>
          <div className="summary-number">
            {rooms.length}
          </div>
        </div>

        <div className="summary-card available">
          <h3>Available</h3>
          <div className="summary-number">
            {
              rooms.filter(
                (room) => room.status === "Available"
              ).length
            }
          </div>
        </div>

        <div className="summary-card occupied">
          <h3>Occupied</h3>
          <div className="summary-number">
            {
              rooms.filter(
                (room) => room.status === "Occupied"
              ).length
            }
          </div>
        </div>

        <div className="summary-card cleaning">
          <h3>Cleaning</h3>
          <div className="summary-number">
            {
              rooms.filter(
                (room) => room.status === "Cleaning"
              ).length
            }
          </div>
        </div>

      </div>


      {/* Floors */}

      {["First Floor", "Second Floor", "Third Floor"].map(
        (floor) => {

          const floorRooms = rooms.filter(
            (room) => room.floor === floor
          );

          return (
            <div
              className="floor-section"
              key={floor}
            >

              <div className="floor-header">
                <h2>{floor}</h2>

                <span>
                  {floorRooms.length} Rooms
                </span>
              </div>


              <div className="rooms-grid">

                {floorRooms.map((room) => (

                  <div
                    className="room-card"
                    key={room.number}
                  >

                    <div className="room-top">

                      <div className="room-number">
                        Room {room.number}
                      </div>

                      <span
                        className={`room-status ${room.status.toLowerCase()}`}
                      >
                        {room.status}
                      </span>

                    </div>


                    <div className="room-info">

                      <p>
                        Type:{" "}
                        <strong>{room.type}</strong>
                      </p>

                      <p>
                        Price:{" "}
                        <span className="room-price">
                          {room.price}
                        </span>
                      </p>

                    </div>


                    <button
                      className={`room-action ${
                        room.status === "Available"
                          ? "book"
                          : ""
                      }`}
                      disabled={room.status !== "Available"}
                    >
                      {room.status === "Available"
                        ? "Book Room"
                        : room.status}
                    </button>

                  </div>

                ))}

              </div>

            </div>
          );
        }
      )}

    </div>
  );
}

export default Rooms;