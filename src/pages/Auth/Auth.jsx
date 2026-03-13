// src/pages/Auth/Auth.jsx (COMPLETE WORKING VERSION)
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import styles from './Auth.module.css';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    resetEmail: ''
  });

  const { login, signup, resetPassword, loginWithGoogle, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  // Redirect if user is already logged in
  useEffect(() => {
    if (currentUser && !forgotPasswordMode) {
      navigate(from, { replace: true });
    }
  }, [currentUser, forgotPasswordMode, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (forgotPasswordMode) {
        await resetPassword(formData.resetEmail);
        setResetEmailSent(true);
        setSuccess(`Password reset email sent to ${formData.resetEmail}. Check your inbox!`);
        setLoading(false);
        return;
      }

      if (isLogin) {
        await login(formData.email, formData.password);
        setSuccess('Successfully logged in!');
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 1000);
      } else {
        // Validation
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if (formData.password.length < 6) {
          throw new Error('Password must be at least 6 characters long');
        }
        
        await signup(formData.email, formData.password, {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email
        });
        
        setSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
          navigate(from, { replace: true });
        }, 2000);
      }
    } catch (error) {
      console.error('Auth error:', error);
      
      const errorMessages = {
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/email-already-in-use': 'Email already registered.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/invalid-email': 'Please enter a valid email.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/network-request-failed': 'Network error. Check connection.',
        'auth/popup-closed-by-user': 'Google sign-in cancelled.',
        'auth/popup-blocked': 'Popup blocked. Please allow popups.',
        'auth/account-exists-with-different-credential': 'Account exists with different method.'
      };
      
      setError(errorMessages[error.code] || error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    setSuccess('');

    try {
      await loginWithGoogle();
      setSuccess('Signed in with Google successfully!');
      
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1000);
    } catch (error) {
      console.error('Google login error:', error);
      setError(error.message || 'Google sign-in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const resetForm = () => {
    setForgotPasswordMode(false);
    setResetEmailSent(false);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      resetEmail: ''
    });
  };

  return (
    <div className={styles.auth}>
      <div className={styles.container}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={styles.authCard}
        >
          {/* Back button for forgot password */}
          {forgotPasswordMode && !resetEmailSent && (
            <button
              onClick={resetForm}
              className={styles.backButton}
              type="button"
            >
              <ArrowLeft size={20} />
              Back to {isLogin ? 'Login' : 'Sign Up'}
            </button>
          )}

          <div className={styles.authHeader}>
            <div className={styles.logo}>
              <div className={styles.logoIcon}>🙏</div>
              <div className={styles.logoText}>
                <span className={styles.logoPrimary}>Platform</span>
                <span className={styles.logoSecondary}>of Faith</span>
              </div>
            </div>
            
            <AnimatePresence mode="wait">
              {forgotPasswordMode ? (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <h1 className={styles.title}>
                    {resetEmailSent ? 'Check Your Email' : 'Reset Password'}
                  </h1>
                  <p className={styles.subtitle}>
                    {resetEmailSent 
                      ? 'We sent password reset instructions to your email.'
                      : 'Enter your email and we will send you a reset link.'
                    }
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="auth"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <h1 className={styles.title}>
                    {isLogin ? 'Welcome Back' : 'Join Our Community'}
                  </h1>
                  <p className={styles.subtitle}>
                    {isLogin 
                      ? 'Sign in to continue your spiritual journey'
                      : 'Create an account to access all features'
                    }
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Success Message */}
          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={styles.success}
            >
              <CheckCircle size={20} />
              <span>{success}</span>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={styles.error}
            >
              {error}
            </motion.div>
          )}

          {/* Tabs - Only show when not in forgot password mode */}
          {!forgotPasswordMode && (
            <div className={styles.tabs}>
              <button
                onClick={() => setIsLogin(true)}
                className={`${styles.tab} ${isLogin ? styles.tabActive : ''}`}
                type="button"
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`${styles.tab} ${!isLogin ? styles.tabActive : ''}`}
                type="button"
              >
                Create Account
              </button>
            </div>
          )}

          {/* Forgot Password Form */}
          <AnimatePresence mode="wait">
            {forgotPasswordMode ? (
              <motion.form
                key="forgot-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className={styles.form}
              >
                {!resetEmailSent ? (
                  <>
                    <div className={styles.formGroup}>
                      <label htmlFor="resetEmail" className={styles.label}>
                        Email Address
                      </label>
                      <div className={styles.inputContainer}>
                        <Mail size={20} className={styles.inputIcon} />
                        <input
                          type="email"
                          id="resetEmail"
                          name="resetEmail"
                          value={formData.resetEmail}
                          onChange={handleChange}
                          placeholder="Enter your email address"
                          className={styles.input}
                          required
                          disabled={loading}
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`${styles.submitButton} ${loading ? styles.loadingButton : ''}`}
                    >
                      {loading ? (
                        <div className={styles.loading}>
                          <div className={styles.spinner}></div>
                          <span>Sending...</span>
                        </div>
                      ) : (
                        'Send Reset Link'
                      )}
                    </button>
                  </>
                ) : (
                  <div className={styles.resetSuccess}>
                    <div className={styles.resetIcon}>
                      <Mail size={48} />
                    </div>
                    <p className={styles.resetText}>
                      Check your email at <strong>{formData.resetEmail}</strong> for password reset instructions.
                    </p>
                    <button
                      type="button"
                      onClick={resetForm}
                      className={styles.backToLogin}
                    >
                      Back to Login
                    </button>
                  </div>
                )}
              </motion.form>
            ) : (
              /* Main Auth Form */
              <motion.form
                key="auth-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit}
                className={styles.form}
              >
                {!isLogin && (
                  <div className={styles.nameFields}>
                    <div className={styles.formGroup}>
                      <label htmlFor="firstName" className={styles.label}>
                        First Name
                      </label>
                      <div className={styles.inputContainer}>
                        <User size={20} className={styles.inputIcon} />
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="Enter your first name"
                          className={styles.input}
                          required={!isLogin}
                          disabled={loading}
                          autoComplete="given-name"
                        />
                      </div>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="lastName" className={styles.label}>
                        Last Name
                      </label>
                      <div className={styles.inputContainer}>
                        <User size={20} className={styles.inputIcon} />
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Enter your last name"
                          className={styles.input}
                          required={!isLogin}
                          disabled={loading}
                          autoComplete="family-name"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className={styles.formGroup}>
                  <label htmlFor="email" className={styles.label}>
                    Email Address
                  </label>
                  <div className={styles.inputContainer}>
                    <Mail size={20} className={styles.inputIcon} />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email address"
                      className={styles.input}
                      required
                      disabled={loading}
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="password" className={styles.label}>
                    Password
                  </label>
                  <div className={styles.inputContainer}>
                    <Lock size={20} className={styles.inputIcon} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className={styles.input}
                      required
                      minLength={6}
                      disabled={loading}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={styles.passwordToggle}
                      disabled={loading}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {!isLogin && (
                    <p className={styles.passwordHint}>
                      Password must be at least 6 characters long
                    </p>
                  )}
                </div>

                {!isLogin && (
                  <div className={styles.formGroup}>
                    <label htmlFor="confirmPassword" className={styles.label}>
                      Confirm Password
                    </label>
                    <div className={styles.inputContainer}>
                      <Lock size={20} className={styles.inputIcon} />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        className={styles.input}
                        required={!isLogin}
                        disabled={loading}
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                )}

                {isLogin && (
                  <div className={styles.rememberForgot}>
                    <label className={styles.remember}>
                      <input 
                        type="checkbox" 
                        disabled={loading}
                        defaultChecked
                      />
                      <span>Remember me</span>
                    </label>
                    <button 
                      type="button" 
                      className={styles.forgotPassword}
                      onClick={() => setForgotPasswordMode(true)}
                      disabled={loading}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`${styles.submitButton} ${loading ? styles.loadingButton : ''}`}
                >
                  {loading ? (
                    <div className={styles.loading}>
                      <div className={styles.spinner}></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    isLogin ? 'Sign In' : 'Create Account'
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Divider - Only show when not in forgot password mode */}
          {!forgotPasswordMode && (
            <>
              <div className={styles.divider}>
                <span>or continue with</span>
              </div>

              {/* Google Login Button */}
              <div className={styles.socialLogin}>
                <button 
                  type="button" 
                  onClick={handleGoogleLogin}
                  disabled={googleLoading || loading}
                  className={`${styles.googleButton} ${googleLoading ? styles.loadingButton : ''}`}
                >
                  {googleLoading ? (
                    <div className={styles.loading}>
                      <div className={styles.spinner}></div>
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    <>
                      <svg className={styles.googleIcon} viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span>Continue with Google</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}

          {/* Terms */}
          {!isLogin && !forgotPasswordMode && (
            <p className={styles.terms}>
              By creating an account, you agree to our{' '}
              <Link to="/terms" className={styles.termsLink}>Terms of Service</Link> and{' '}
              <Link to="/privacy" className={styles.termsLink}>Privacy Policy</Link>
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;