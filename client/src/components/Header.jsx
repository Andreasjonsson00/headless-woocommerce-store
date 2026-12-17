import { Link } from "react-router-dom";
import "./Header.css";

function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="logo" aria-label="STEG - Home">
        STEG.
      </Link>

      <nav aria-label="Main navigation">
        <Link to="/products">Shop</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Link className="cart" to="/products" aria-label="Shopping cart">
        Cart (0)
      </Link>
    </header>
  );
}

export default Header;
