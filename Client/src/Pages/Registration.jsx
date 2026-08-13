import React, { useState } from 'react';

const HotelRegistrationPage = () => {
  const [formData, setFormData] = useState({
    hotelName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    email: '',
  });

  const [logoPreview, setLogoPreview] = useState(null);

  // Handle standard input updates
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle logo upload preview
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Hotel Registered Data:', { ...formData, logoPreview });
    alert('Hotel Registration submitted successfully!');
  };

  return (
    <div className="min-h-screen bg-base-100 text-base-content py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center mb-8">
          <span className="px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-semibold uppercase tracking-wider inline-block">
            Onboarding Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight">
            Register Your{' '}
            <span className="bg-gradient-to-r from-teal-500 to-orange-500 bg-clip-text text-transparent">
              Hotel Property
            </span>
          </h1>
          <p className="text-sm text-base-content/70 mt-2">
            Enter your hotel details below to start managing rooms, guests, and operations.
          </p>
        </div>

        {/* Registration Card */}
        <div className="bg-base-100 border border-base-200 shadow-2xl rounded-3xl p-6 sm:p-10 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* 1. HOTEL LOGO UPLOAD */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Hotel Logo <span className="text-orange-500">*</span>
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-base-200/50 border border-dashed border-base-300">
                
                {/* Logo Preview Area */}
                <div className="w-24 h-24 rounded-2xl bg-base-100 border-2 border-dashed border-base-300 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Hotel Logo Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-2 text-base-content/40">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8 mx-auto"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span className="text-[10px] block font-medium mt-1">No Image</span>
                    </div>
                  )}
                </div>

                {/* Upload Input */}
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={handleLogoChange}
                    className="file-input file-input-bordered file-input-teal file-input-sm w-full max-w-xs focus:outline-none"
                  />
                  <p className="text-xs text-base-content/60">
                    Upload PNG, JPG, or SVG. Maximum file size 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. HOTEL NAME */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">
                  Hotel Name <span className="text-orange-500">*</span>
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="hotelName"
                  required
                  placeholder="e.g. Grand Royale Resort & Spa"
                  value={formData.hotelName}
                  onChange={handleChange}
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500 pl-11"
                />
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
              </div>
            </div>

            {/* 3. HOTEL ADDRESS */}
            <div className="space-y-4">
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold">
                    Street Address <span className="text-orange-500">*</span>
                  </span>
                </label>
                <textarea
                  name="address"
                  required
                  rows="3"
                  placeholder="e.g. 123 Beachfront Blvd, Suite 400"
                  value={formData.address}
                  onChange={handleChange}
                  className="textarea textarea-bordered w-full rounded-xl focus:outline-none focus:border-teal-500 resize-none"
                ></textarea>
              </div>

              {/* City, State, Zip Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium text-xs">City</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    placeholder="Miami"
                    value={formData.city}
                    onChange={handleChange}
                    className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500 text-sm"
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium text-xs">State / Province</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    placeholder="Florida"
                    value={formData.state}
                    onChange={handleChange}
                    className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500 text-sm"
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium text-xs">Zip / Postal Code</span>
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    placeholder="33139"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* 4. CONTACT DETAILS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold">Contact Email</span>
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="contact@grandroyale.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold">Phone Number</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input input-bordered w-full rounded-xl focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            {/* SUBMIT ACTION */}
            <div className="pt-4">
              <button
                type="submit"
                className="btn w-full bg-gradient-to-r from-teal-500 to-orange-500 hover:from-teal-600 hover:to-orange-600 text-white border-none rounded-xl text-base font-bold shadow-lg shadow-teal-500/20 py-3"
              >
                Register Property
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default HotelRegistrationPage;