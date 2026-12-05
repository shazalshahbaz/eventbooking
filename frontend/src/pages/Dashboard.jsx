import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <Container className="py-16">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Welcome, {user.name}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        {user.email} • role: <strong>{user.role}</strong>
      </p>
      <Button onClick={logout} variant="outline" className="mt-6">Logout</Button>
    </Container>
  );
}