import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const from = location.state?.from?.pathname || "/dashboard";
  if (isAuthenticated) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  const input =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-white/20 dark:bg-navy-900 dark:text-white";

  return (
    <Container className="py-16">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Login (temporary)</h1>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="w-full">Login</Button>
      </form>
    </Container>
  );
}