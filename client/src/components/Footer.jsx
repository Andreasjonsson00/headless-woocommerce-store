import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <Link to="/" className="footer-logo">
        STEG.
      </Link>

      <p>© {new Date().getFullYear()} Steg Shoes. Made for every step.</p>

      <nav aria-label="Footer navigation">
        <Link to="/products">Shop</Link>
        <a href="mailto:example@example.com">Contact</a>
      </nav>
    </footer>
  );
}

export default Footer;
