import logo from './logo.svg';
import './App.css';
import { BrowserRouter,Routes,Route } from 'react-router';
import Main from './Main';
import First from './First'
import Ready from './Ready'

function App() {
  return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element={<First />} />
    <Route path="/main" element={<Main />} />
     <Route path="/ready" element={<Ready />} />
  </Routes>
  </BrowserRouter>
  );
}

export default App;
