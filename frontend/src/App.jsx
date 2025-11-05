import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import Navbar from './components/common/Navbar';
import Login from './pages/Login';

function App() {

  return (
    <BrowserRouter>
      <div className='min-h-screen bg-gray-50'>
        <Navbar/>
        <main className='container mx-auto px-4 py-8'>
          <Routes>
            <Route path="/" element={<Dashboard/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/register" element={<Register/>}/>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
