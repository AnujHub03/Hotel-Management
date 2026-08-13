import React, { useState } from "react";
import "./Foods.css";

function Foods() {
  const [search, setSearch] = useState("");

  const foods = [
    {
      id: 1,
      name: "Paneer Butter Masala",
      category: "Main Course",
      price: 220,
    },
    {
      id: 2,
      name: "Dal Tadka",
      category: "Main Course",
      price: 150,
    },
    {
      id: 3,
      name: "Veg Biryani",
      category: "Rice",
      price: 180,
    },
    {
      id: 4,
      name: "Masala Dosa",
      category: "South Indian",
      price: 120,
    },
    {
      id: 5,
      name: "Chole Bhature",
      category: "North Indian",
      price: 140,
    },
    {
      id: 6,
      name: "Fresh Lime Soda",
      category: "Drinks",
      price: 80,
    },
  ];

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="food-page">

      <div className="card">

        <div className="card-header">
          <div>
            <h2>🍽️ Food Menu</h2>

            <span className="food-subtitle">
              100% Pure Veg
            </span>
          </div>

          <input
            type="text"
            placeholder="🔍 Search food items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="food-search"
          />
        </div>


        <div className="food-menu">

          {filteredFoods.map((food) => (
            <div className="food-item" key={food.id}>

              <div className="food-icon">
                🍛
              </div>

              <div className="food-details">

                <h3>{food.name}</h3>

                <p>{food.category}</p>

                <strong>
                  ₹{food.price}
                </strong>

              </div>

              <button className="food-add-btn">
                + Add
              </button>

            </div>
          ))}

        </div>


        {filteredFoods.length === 0 && (
          <div className="food-empty">
            No food items found.
          </div>
        )}


        <div className="food-order-footer">

          <h3>
            Total: ₹<span>0</span>
          </h3>

          <button className="btn btn-success">
            Create Food Order (Walk-in)
          </button>

        </div>

      </div>

    </div>
  );
}

export default Foods;