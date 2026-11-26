import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'
import MainPage from './pages/Mainpage';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';



function App() {

  return (
      <Router>
        <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/profile/:username" element={<Profile />} />
        </Routes>
      </Router>
  )
}

export default App;
