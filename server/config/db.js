const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect('mongodb+srv://ankushdhull9908_db_user:zuyFKjhWIwX4UoPX@cluster0.ndst7c2.mongodb.net/?appName=Cluster0');
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed", error.message);
    process.exit(1);
  }
};


module.exports = connectDB;