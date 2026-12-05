import Hero from "../components/home/Hero.jsx";
import Categories from "../components/home/Categories.jsx";
import FeaturedEvents from "../components/home/FeaturedEvents.jsx";
import TrendingEvents from "../components/home/TrendingEvents.jsx";
import WhyChoose from "../components/home/WhyChoose.jsx";
import Newsletter from "../components/home/Newsletter.jsx";

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedEvents />
      <TrendingEvents />
      <WhyChoose />
      <Newsletter />
    </>
  );
}