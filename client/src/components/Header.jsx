import { Link } from "react-router-dom";
import { useCart } from "../context/cart";
import "./Header.css";

function Header() {
  const { itemCount } = useCart();

  return (
    <header className="site-header">
      <Link to="/" className="logo" aria-label="STEG - Home">
        STEG.
      </Link>

      <nav aria-label="Main navigation">
        <Link to="/products">Shop</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Link className="cart" to="/cart" aria-label={`Shopping cart, ${itemCount} items`}>
        Cart ({itemCount})
      </Link>
    </header>
  );
}

export default Header;
