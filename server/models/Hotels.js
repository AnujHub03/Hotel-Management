const mongoose = require("mongoose");


const hotelSchema = new mongoose.Schema({

    logourl: {
        type: String
    },

    hotelname: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    city: {
        type: String
    },

    state: {
        type: String
    },

    zipcode: {
        type: String
    },

    email: {
        type: String
    },

    phone: {
        type: String
    },
    password:{
        type:String
    }

});


module.exports = mongoose.model("Hotel", hotelSchema);