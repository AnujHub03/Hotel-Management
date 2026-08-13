const express = require("express");
const router = express.Router();
const Hotel = require("../models/Hotels");


router.post('/register',async (req,res)=>{


    try {

        const {
            
            logourl,
            hotelName,
            address,
            city,
            state,
            zipCode,
            email,
            phone,
            password
        } = req.body;


        const hotel = await Hotel.create({

           

            logourl: logourl,

            hotelname: hotelName,

            address: address,

            city: city,

            state: state,

            zipcode: zipCode,

            email: email,

            phone: phone,
            password:password

        });


        res.status(201).json({
            hotel: {
                hotelName
            }
        });


    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: "Failed to register hotel",

            error: error.message

        });

    }
})


router.post("/login", async (req, res) => {

    try {

        const { emailOrPhone, password } = req.body;

        const hotel = await Hotel.findOne({
            $or: [
                { email: emailOrPhone },
                { phone: emailOrPhone }
            ]
        });

        if (!hotel) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        if (hotel.password !== password) {
            return res.status(401).json({
                message: "Incorrect password"
            });
        }

        res.status(200).json({
            message: "Login successful",
            hotel: hotel
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });

    }

});

module.exports = router;
