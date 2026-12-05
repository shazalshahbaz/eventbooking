import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-6xl font-extrabold text-brand-600">404</h1>
      <p className="mt-4 text-slate-600">Oops! Ye page maujood nahi hai.</p>
      <Button to="/" className="mt-8">Go Home</Button>
    </Container>
  );
}