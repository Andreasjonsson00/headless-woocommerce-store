import { Link } from "react-router-dom";
import "./Header.css";

function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="logo">
        STEG.
      </Link>

      <nav>
        <Link to="/products">Shop</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Link className="cart" to="/products">
        Cart (0)
      </Link>
    </header>
  );
}

export default Header;
