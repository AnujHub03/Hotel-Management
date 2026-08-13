import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import Home from './Pages/Home'
import Navbar from './Components/Navbar'
import HotelRegistrationPage from './Pages/Registration'
import AdminPanel from './Pages/Dashboard'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <Navbar/>
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/register' element={<HotelRegistrationPage/>} />
      <Route path='/dashboard' element={<AdminPanel/>} />
    </Routes>
    </>
  )
}

export default App
