import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [busy, setBusy] = useState(false);
    const from = location.state?.from === "/checkout" ? "/checkout" : "/";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            const user = await login(email, password);
            navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally { setBusy(false); }
    };

    return (
        <div className="max-w-md mx-auto mt-12 bg-card border rounded-xl p-6 shadow-sm">
            <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <LogIn className="w-6 h-6 text-primary" /> Login to DevGear
            </h1>
            <p className="text-sm text-muted-foreground mb-6">Sign in to your account.</p>

            {error && <div className="bg-destructive/15 text-destructive p-3 rounded-lg text-sm mb-4">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="text-sm font-medium">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border p-2 rounded-lg bg-background mt-1"
                    />
                </div>
                <div>
                    <label className="text-sm font-medium">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full border p-2 rounded-lg bg-background mt-1"
                    />
                </div>
                <button type="submit" disabled={busy} className="w-full bg-primary text-primary-foreground font-semibold py-2 rounded-lg hover:opacity-90">
                    {busy ? "Signing in…" : "Sign In"}
                </button>
            </form>
            <p className="mt-4 text-sm">New customer? <Link to="/register" state={{ from }} className="text-primary underline">Create an account</Link></p>
        </div>
    );
}