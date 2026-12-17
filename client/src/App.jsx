import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Header from "./components/Header";
import Products from "./pages/Products";
import Product from "./pages/Product";
import Footer from "./components/Footer";

function App() {
  return (
    <BrowserRouter>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<Product />} />
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
