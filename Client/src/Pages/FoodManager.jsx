import React from "react";
import "./FoodManager.css";

function FoodManager() {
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
  ];

  return (
    <div className="food-manager-page">

      <div className="card">

        <div className="card-header">
          <div>
            <h2>⚙️ Food Menu Manager</h2>

            <span>
              Add, Edit, Delete menu items
            </span>
          </div>

          <button className="btn btn-primary">
            + Add Food
          </button>
        </div>


        <div className="food-manager-list">

          {foods.map((food) => (
            <div className="manager-food-item" key={food.id}>

              <div>
                <h3>{food.name}</h3>

                <p>
                  {food.category}
                </p>
              </div>

              <strong>
                ₹{food.price}
              </strong>

              <div className="manager-actions">
                <button className="edit-btn">
                  Edit
                </button>

                <button className="delete-btn">
                  Delete
                </button>
              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

export default FoodManager;