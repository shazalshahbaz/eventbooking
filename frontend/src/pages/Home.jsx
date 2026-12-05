import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import ServerStatus from "../components/common/ServerStatus.jsx";

export default function Home() {
  return (
    <section className="bg-gradient-to-b from-brand-50 to-slate-50 py-24">
      <Container className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Discover & Book <span className="text-brand-600">Amazing Events</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Eventify makes finding and booking your next experience simple, fast and secure.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button to="/events">
              <Ticket size={18} /> Browse Events
            </Button>
            <Button variant="outline" to="/events">
              Learn More
            </Button>
          </div>
          <div className="mt-10">
            <ServerStatus />
          </div>
        </motion.div>
      </Container>
    </section>
  );
}