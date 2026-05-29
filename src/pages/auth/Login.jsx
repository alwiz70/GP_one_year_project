import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Check } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [success, setSuccess] = useState(location.state?.message || null);
  const [isResetting, setIsResetting] = useState(false);
  const { mockLogin } = useAuth();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'facebook',
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
      
      if (!email) {
          setError("Please provide your registered email address.");
          setLoading(false);
          return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/update-password`
      });

      if (error) {
          setError(error.message);
      } else {
          setSuccess("Recovery Email successfully dispatched! Validate your inbox for the reset link.");
          setIsResetting(false);
      }
      setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
    }

    // fetch role to redirect accordingly
    const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', authData.user.id)
        .single();
    
    const userRole = roleData?.role || 'buyer';

    if (userRole === 'blocked') {
        setError('Your account has been blocked or banned by an administrator.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
    }

    if (userRole === 'admin') navigate('/dashboard/admin');
    else if (userRole === 'seller') navigate('/dashboard/seller');
    else navigate('/');
    
    setLoading(false);
  };

  return (
    // Main container with the purple gradient background
    <div className="min-h-screen flex items-center justify-center p-4 pt-32 bg-gray-100">
      {/* Central Login Card */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">

        {/* Header Section with Icon and Title */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-gray-50 p-2 rounded-xl mb-4">
            <Home className="w-8 h-8 text-[#06cc50]" />
          </div>
          <h1 className="text-3xl font-bold text-[#06cc50]">{isResetting ? "Reset Password" : "Welcome Back!"}</h1>
          <p className="text-gray-500 mt-1">{isResetting ? "We'll send you an email payload to securely override your credentials." : "Login to your account"}</p>
        </div>

        {/* Social Login Buttons */}
        <div className="flex gap-4 mb-6">
          <button 
            type="button"
            onClick={handleFacebookLogin}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {/* Facebook Logo SVG */}
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Facebook
          </button>
          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {/* Google Logo SVG */}
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5.04c1.91 0 3.63.66 4.99 1.74l3.73-3.73C18.27 1.19 15.33 0 12 0 7.39 0 3.39 2.77 1.47 6.82l4.34 2.17C7.11 6.45 9.36 5.04 12 5.04z" />
              <path fill="#4285F4" d="M23.49 12.28c0-.86-.07-1.68-.22-2.47H12v4.68h6.45c-.28 1.48-1.12 2.73-2.38 3.57l3.86 2.99c2.25-2.08 3.56-5.13 3.56-8.77z" />
              <path fill="#FBBC05" d="M5.81 14.3c-.23-.68-.36-1.41-.36-2.15s.13-1.47.36-2.15L1.47 7.82C.53 9.77 0 11.93 0 14.15s.53 4.38 1.47 6.33l4.34-2.17z" />
              <path fill="#34A853" d="M12 24c3.25 0 5.97-1.08 7.96-2.91l-3.86-2.99c-1.08.72-2.47 1.15-4.1 1.15-3.14 0-5.81-2.12-6.76-4.96l-4.34 2.17C3.39 21.23 7.39 24 12 24z" />
            </svg>
            Google
          </button>
        </div>

        {/* "OR" Divider */}
        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-gray-300 w-full"></div>
          <span className="bg-white px-3 text-gray-400 text-sm absolute">OR</span>
        </div>

        {/* Login/Reset Form */}
        <form className="space-y-4" onSubmit={isResetting ? handleReset : handleLogin}>
          {success && (
              <div className="bg-green-50 text-green-700 p-3 mb-2 rounded-md text-sm border border-green-200 mt-[-10px]">
                  {success}
              </div>
          )}
          {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-200">
                  {error}
              </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            />
          </div>
          
          {!isResetting && (
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Password *</label>
                <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#06cc50] focus:border-transparent"
                />
            </div>
          )}

          {/* Remember me & Forgot Password */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-gray-600 cursor-pointer">
              <input type="checkbox" className="form-checkbox h-4 w-4 text-[#06cc50] border-gray-300 rounded mr-2 focus:ring-[#06cc50]" />
              Remember me
            </label>
            <button type="button" onClick={() => { setIsResetting(!isResetting); setError(null); setSuccess(null); }} className="text-[#06cc50] hover:text-[#00CC00] hover:underline font-medium">
                {isResetting ? 'Return to Login Mode' : 'Forgot password ?'}
            </button>
          </div>

          {/* Submit Button */}
          <button disabled={loading} type="submit" className="w-full bg-[#06cc50] text-white font-bold py-3 rounded-md hover:bg-[#00CC00] transition disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? 'PROCESSING...' : (isResetting ? 'ISSUE RECOVERY EMAIL' : 'LOGIN')}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-600">
          Don't have an Account ? <Link to="/signup" className="text-[#06cc50] font-bold hover:text-[#00CC00] hover:underline">Sign Up here</Link>
        </div>

        {/* Security Benefits List */}
        <div className="mt-8 space-y-1">
          <div className="flex items-center text-xs text-gray-500">
            <Check className="w-4 h-4 mr-1 text-gray-400" /> secure & encrypted login
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Check className="w-4 h-4 mr-1 text-gray-400" /> Access your saved properties
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Check className="w-4 h-4 mr-1 text-gray-400" /> Manage your listings
          </div>
        </div>

        {/* Developer Bypass / Quick Demo Login */}
        <div className="mt-8 pt-6 border-t border-dashed border-gray-200">
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1 flex items-center gap-1.5">
              ⚡ Developer Demo Quick Access
            </h3>
            <p className="text-[11px] text-emerald-600 mb-3">
              No local backend/db needed! Instantly log in as any role to test full application capabilities.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  mockLogin('buyer', 'buyer.demo@example.com', 'Demo Buyer');
                  navigate('/');
                }}
                className="py-2 px-1 text-center bg-white border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl shadow-sm transition active:scale-95"
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => {
                  mockLogin('seller', 'seller.demo@example.com', 'Demo Seller');
                  navigate('/dashboard/seller');
                }}
                className="py-2 px-1 text-center bg-white border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl shadow-sm transition active:scale-95"
              >
                Seller
              </button>
              <button
                type="button"
                onClick={() => {
                  mockLogin('admin', 'admin.demo@example.com', 'Demo Admin');
                  navigate('/dashboard/admin');
                }}
                className="py-2 px-1 text-center bg-white border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl shadow-sm transition active:scale-95"
              >
                Admin
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
