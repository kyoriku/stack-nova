import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/SEO';
import { AuthCard } from '../../components/AuthCard';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [sessionMessage, setSessionMessage] = useState('');
  const { login, isLoading, verifySession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Check for session expiration message on mount
  useEffect(() => {
    const message = sessionStorage.getItem('loginMessage');
    if (message) {
      setSessionMessage(message);
      sessionStorage.removeItem('loginMessage');
    }
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const oauthError = urlParams.get('error');

    if (oauthError === 'oauth_failed') {
      setError('Google sign-in failed. Please try again.');
    } else if (oauthError === 'oauth_cancelled') {
      setError('Google sign-in was cancelled.');
    } else if (oauthError === 'account_exists') {
      setError('An account with this email already exists. Sign in with your email and password.');
    } else if (oauthError === 'oauth_unverified') {
      setError("Your Google account's email address isn't verified, so it can't be used to sign in.");
    } else if (oauthError === 'rate_limited') {
      setError('Too many sign-in attempts. Please wait 15 minutes and try again.');
    } else if (oauthError === 'session_error') {
      setError('Something went wrong signing you in. Please try again.');
    }
  }, [location]);

  useEffect(() => {
    const handleOAuthReturn = async () => {
      if (location.state?.fromOAuth || localStorage.getItem('oauth_return_path')) {
        const returnPath = localStorage.getItem('oauth_return_path');
        localStorage.removeItem('oauth_return_path');

        try {
          await verifySession();
          if (returnPath) {
            navigate(returnPath, { replace: true });
          }
        } catch (error) {
          console.error('OAuth session verification failed:', error);
        }
      }
    };

    handleOAuthReturn();
  }, [location, verifySession, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSessionMessage(''); // Clear session message when attempting login

    try {
      const from = location.state?.from || '/dashboard';
      await login(email, password, from, rememberMe);
    } catch (err) {
      setError(err.message);
    }
  };

  // Clear session message when user starts typing
  const handleInputChange = (setter) => (e) => {
    if (sessionMessage) {
      setSessionMessage('');
    }
    setter(e.target.value);
  };

  const returnPath = location.state?.from || '/dashboard';

  return (
    <>
      <SEO
        title="Sign in"
        description="Sign in to your StackNova account to post questions, share solutions, and engage with the developer community."
        canonicalPath="/login"
        noIndex={true}
      />

      <AuthCard
        title="Sign in"
        subtitle="Welcome back to StackNova"
        googleText="Sign in with Google"
        returnPath={returnPath}
        footer={<>Don't have an account? <Link to="/signup" state={location.state} className="link">Sign up</Link></>}
      >
        {sessionMessage && (
          <div role="status" className="alert-warning flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
            {sessionMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={handleInputChange(setEmail)}
              autoComplete="email"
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
              onChange={handleInputChange(setPassword)}
              autoComplete="current-password"
              className="input"
              required
            />
          </div>

          <label htmlFor="remember-me" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
            />
            Remember me for 7 days
          </label>

          {error && <div role="alert" className="alert-error">{error}</div>}

          <button type="submit" disabled={isLoading} className="btn btn-primary w-full py-2.5">
            {isLoading ? <span className="spinner" aria-label="Signing in" /> : 'Sign in'}
          </button>
        </form>
      </AuthCard>
    </>
  );
};

export default Login;