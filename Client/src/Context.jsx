import React, { createContext, useContext, useEffect, useState } from "react";


// Create Context
const HotelContext = createContext();


// Context Provider
export const HotelProvider = ({ children }) => {

    const [hotelData, setHotelData] = useState(null);


    // Get hotel data from localStorage when app starts
    useEffect(() => {

        const data = localStorage.getItem("HotelData");

        if (data) {
            try {
                const parsedData = JSON.parse(data);
                setHotelData(parsedData);
            } catch (error) {
                console.log("Error reading hotel data:", error);
            }
        }

    }, []);


    // Logout
    const logout = () => {

        localStorage.removeItem("HotelData");

        setHotelData(null);
    };


    return (
        <HotelContext.Provider
            value={{
                hotelData,
                setHotelData,
                logout
            }}
        >
            {children}
        </HotelContext.Provider>
    );
};


// Custom hook
export const useHotel = () => {

    return useContext(HotelContext);

};


export default HotelContext;