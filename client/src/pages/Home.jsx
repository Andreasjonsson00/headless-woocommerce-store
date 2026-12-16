import sneakers from "../assets/sneakers.webp";
import running from "../assets/running-shoes.webp";
import newArrivals from "../assets/new-arrivals.webp";
import heroImage from "../assets/hero.webp";
import "./Home.css";

const Home = () => {
  return (
    <main>
      <section className="hero">
        <img className="hero-image" src={heroImage} alt="Falling shoes" />
        <div>
          <p>Shoes for every step</p>
          <h1>
            Walk your own
            <br />
            <em>way.</em>
          </h1>
          <a className="button" href="#collections">
            Shop shoes
          </a>
        </div>
      </section>

      <section className="intro">
        <h2>
          Shoes made for living, from the first step to the next adventure.
        </h2>
        <p>
          We choose timeless design, comfortable fits and materials made to
          last.
        </p>
      </section>

      <section className="collections" id="collections">
        <div className="cards">
          <a className="card">
            <img src={sneakers} alt="Sneakers" />
            <h3>Sneakers</h3>
          </a>
          <a className="card">
            <img src={running} alt="Running shoes" />
            <h3>Running shoes</h3>
          </a>
          <a className="card">
            <img src={newArrivals} alt="Shoes" />
            <h3>New arrivals</h3>
          </a>
        </div>
      </section>

      <section className="contact">
        <p>Steg Shoes</p>
        <h2>Find your next favourite pair.</h2>
        <a className="button light" href="mailto:example@example.com">
          Contact us
        </a>
      </section>
    </main>
  );
};

export default Home;
