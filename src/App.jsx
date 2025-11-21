import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from "./pages/Home";
import { About } from './pages/About.jsx';
import { Services } from './pages/Services.jsx';
import { Charts } from './pages/Charts.jsx';
import { Contact } from './pages/Contact.jsx';
import { Upload } from './pages/Upload.jsx';
import { Header } from './components/Header.jsx';

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/charts" element={<Charts />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/upload" element={<Upload />} />
      </Routes>
    </Router>
  );
}

export default App;
