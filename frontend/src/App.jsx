import { useState } from 'react';
import { BrowerRouter, Routes, Route, Navigate} from 'react-router-dom';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import Navbar from './components/common/Navbar';

function App() {
  const [count, setCount] = useState(0);
  
  return (
    <BrowerRouter>
      <div className='app'>
        <Navbar/>
        <main className='main-content'>
          <Routes>
            <Route path="/" element={<Dashboard/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/register" element={<Register/>}/>
          </Routes>
        </main>
      </div>
    </BrowerRouter>
  )
}

export default App
