import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './pages/login';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<h1>Hospital Management System</h1>} />
        <Route path="/login" element={<Login />} />
        {/* Add more routes as needed */}
      </Routes>
    </Router>
  );
}
export default App;
function App() {
  return (
    <div>
      <h1>Hospital Management Frontend</h1>
      {/* Your components will go here */}
    </div>
  );
}
export default App;
