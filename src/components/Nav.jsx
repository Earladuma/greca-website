import { Link } from 'react-router-dom';

export const Nav = () => (
  <nav>
    <Link to="/">Home</Link>
    <Link to="/about">About</Link>
    <Link to="/services">Services</Link>
    <Link to="/charts">Charts</Link>
    <Link to="/contact">Contact</Link>
    <Link to="/upload">Upload</Link>
  </nav>
);
