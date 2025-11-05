import { useState } from 'react';
import { BrowerRouter, Routes, Route, Navigate} from 'react-router-dom';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import Dashboard from './pages/Dashboard';

function App() {
  const [count, setCount] = useState(0);
  
  return (
    <BrowerRouter>
      <Routes>
        <Route path="/" element={<Dashboard/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Login/>}/>
      </Routes>
    </BrowerRouter>
  )
}

export default App
