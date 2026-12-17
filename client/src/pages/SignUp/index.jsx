import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/SEO';
import { AuthCard } from '../../components/AuthCard';

const Signup = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [passwordFocused, setPasswordFocused] = useState(false);
  const { signup, isLoading } = useAuth();
  const location = useLocation();

  const hasMinLength = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;

  const returnPath = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isPasswordValid) {
      setError('Please ensure your password meets all requirements.');
      return;
    }

    try {
      const from = location.state?.from || '/dashboard';
      await signup(username, email, password, from);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <SEO
        title="Sign up"
        description="Create your StackNova account and join our community of developers to share knowledge and find solutions."
        canonicalPath="/signup"
        noIndex={true}
      />

      <AuthCard
        title="Join StackNova"
        subtitle="Ask questions and share what you know."
        googleText="Sign up with Google"
        returnPath={returnPath}
        footer={<>Already have an account? <Link to="/login" state={location.state} className="link">Sign in</Link></>}
        note={<>By signing up, you agree to the <Link to="/terms" className="link">Terms of Use</Link> and <Link to="/privacy" className="link">Privacy Policy</Link>.</>}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="label">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              className="input"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              className="input"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              autoComplete="new-password"
              className="input"
              required
              minLength={8}
              aria-describedby="password-requirements"
            />
            <ul
              id="password-requirements"
              className={`mt-2 space-y-1 text-sm text-gray-500 dark:text-gray-400 ${passwordFocused || password.length > 0 ? '' : 'sr-only'}`}
            >
                <li className={`flex items-center gap-2 ${hasMinLength ? 'text-green-700 dark:text-green-400' : ''}`}>
                  {hasMinLength ? <Check size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
                  At least 8 characters
                  <span className="sr-only">{hasMinLength ? '(met)' : '(not met)'}</span>
                </li>
                <li className={`flex items-center gap-2 ${hasLetter ? 'text-green-700 dark:text-green-400' : ''}`}>
                  {hasLetter ? <Check size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
                  At least one letter
                  <span className="sr-only">{hasLetter ? '(met)' : '(not met)'}</span>
                </li>
                <li className={`flex items-center gap-2 ${hasNumber ? 'text-green-700 dark:text-green-400' : ''}`}>
                  {hasNumber ? <Check size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
                  At least one number
                  <span className="sr-only">{hasNumber ? '(met)' : '(not met)'}</span>
                </li>
            </ul>
          </div>

          {error && <div role="alert" className="alert-error">{error}</div>}

          <button
            type="submit"
            disabled={isLoading || (!isPasswordValid && password.length > 0)}
            className="btn btn-primary w-full py-2.5"
          >
            {isLoading ? <span className="spinner" aria-label="Signing up" /> : 'Create account'}
          </button>
        </form>
      </AuthCard>
    </>
  );
};

export default Signup;