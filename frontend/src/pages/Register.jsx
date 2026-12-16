import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from === '/checkout' ? '/checkout' : '/';
    async function submit(e) {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            await API.post('/auth/register', { name, email, password });
            try {
                await login(email, password);
                navigate(from, { replace: true });
            } catch {
                navigate('/login', { replace: true, state: { from } });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally { setBusy(false); }
    }
    return <div className="max-w-md mx-auto mt-12 bg-card border rounded-xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold mb-2">Create your account</h1>
        <p className="text-sm text-muted-foreground mb-6">Register to shop with DevGear.</p>
        {error && <div role="alert" className="bg-destructive/15 text-destructive p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium">Name<input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="w-full border p-2 rounded-lg bg-background mt-1" /></label>
            <label className="block text-sm font-medium">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border p-2 rounded-lg bg-background mt-1" /></label>
            <label className="block text-sm font-medium">Password<input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border p-2 rounded-lg bg-background mt-1" /></label>
            <button disabled={busy} className="w-full bg-primary text-primary-foreground font-semibold py-2 rounded-lg">{busy ? 'Creating account…' : 'Register'}</button>
        </form>
        <p className="mt-4 text-sm">Already registered? <Link to="/login" state={{ from }} className="text-primary underline">Sign in</Link></p>
    </div>;
}
