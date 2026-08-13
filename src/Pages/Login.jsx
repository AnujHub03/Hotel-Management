import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useHotel } from "../Context";

const Login = () => {

    const [loginData, setLoginData] = useState({
        emailOrPhone: "",
        password: ""
    });
    const { setHotelData} = useHotel();

    

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;

        setLoginData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const response = await fetch(
                "http://localhost:3001/newapi/hotel/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(loginData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setHotelData(data.hotel)

            // Save logged-in hotel
            localStorage.setItem(
                "HotelData",
                JSON.stringify(data.hotel)
            );

            alert("Login successful!");

            navigate('/dashboard')
            

        } catch (error) {

            console.log(error);
            alert(error.message || "Something went wrong");

        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-base-100 px-4">

            <div className="w-full max-w-md">

                {/* Header */}

                <div className="text-center mb-8">

                    <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-600 text-xs font-semibold uppercase">
                        Hotel Management
                    </span>

                    <h1 className="text-3xl font-extrabold mt-4">
                        Welcome Back
                    </h1>

                    <p className="text-sm text-base-content/60 mt-2">
                        Login to manage your hotel
                    </p>

                </div>


                {/* Login Card */}

                <div className="bg-base-100 border border-base-200 shadow-2xl rounded-3xl p-6 sm:p-8">

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Email / Phone */}

                        <div className="form-control">

                            <label className="label">

                                <span className="label-text font-semibold">
                                    Email or Phone
                                </span>

                            </label>

                            <input
                                type="text"
                                name="emailOrPhone"
                                required
                                placeholder="Enter email or phone"
                                value={loginData.emailOrPhone}
                                onChange={handleChange}
                                className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500"
                            />

                        </div>


                        {/* Password */}

                        <div className="form-control">

                            <label className="label">

                                <span className="label-text font-semibold">
                                    Password
                                </span>

                            </label>

                            <input
                                type="password"
                                name="password"
                                required
                                placeholder="Enter your password"
                                value={loginData.password}
                                onChange={handleChange}
                                className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500"
                            />

                        </div>


                        {/* Login Button */}

                        <button
                            type="submit"
                            className="btn w-full bg-gradient-to-r from-teal-500 to-orange-500 hover:from-teal-600 hover:to-orange-600 text-white border-none rounded-xl text-base font-bold"
                        >
                            Login
                        </button>

                    </form>


                    {/* Register Link */}

                    <div className="text-center mt-6">

                        <p className="text-sm text-base-content/70">

                            Don't have an account?{" "}

                            <Link
                                to="/register"
                                className="text-teal-500 font-semibold hover:text-orange-500"
                            >
                                Register your hotel
                            </Link>

                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Login;