import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, HeartPulse, Lock, Mail, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authApi } from '../services/api';

export default function LoginPage() {
  const { doctor, login } = useApp();
  const navigate = useNavigate();
  const demoDoctors = authApi.getDemoDoctors();

  const [email, setEmail] = useState(demoDoctors[0].email);
  const [password, setPassword] = useState(demoDoctors[0].demoPassword);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  if (doctor) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Please enter your clinical email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Please enter your password.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login({ email, password, rememberMe });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectDemoDoctor = (doc) => {
    setEmail(doc.email);
    setPassword(doc.demoPassword);
    setError('');
    setFieldErrors({});
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F6F7FB] px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6D28D9] text-white shadow-sm">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-xl font-bold tracking-tight text-gray-900">MediPulse</span>
            <span className="block text-[13px] text-gray-500">
              Smart Pill Dispenser Clinical Portal
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900">Doctor Sign In</h1>
          <p className="mt-1.5 text-[14px] text-gray-500">
            Sign in to monitor your assigned elderly patients, medication adherence, and connected dispensers.
          </p>

          {error ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[13px] text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-[13px] font-medium text-gray-700">
                Clinical email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="doctor@medipulse.health"
                  className={`w-full rounded-xl border bg-white py-2.5 pr-4 pl-10 text-[14px] text-gray-900 placeholder:text-gray-400 transition-colors duration-150 focus:outline-none ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-gray-200 focus:border-[#6D28D9]'
                  }`}
                />
              </div>
              {fieldErrors.email ? (
                <p className="mt-1 text-[13px] text-rose-600">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="password" className="block text-[13px] font-medium text-gray-700">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border bg-white py-2.5 pr-11 pl-10 text-[14px] text-gray-900 placeholder:text-gray-400 transition-colors duration-150 focus:outline-none ${
                    fieldErrors.password
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-gray-200 focus:border-[#6D28D9]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-gray-400 transition-colors duration-150 hover:text-gray-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p className="mt-1 text-[13px] text-rose-600">{fieldErrors.password}</p>
              ) : null}
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 accent-[#6D28D9]"
                />
                <span>Remember me on this workstation</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-xl bg-[#6D28D9] px-4 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#5B21B6] disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign in to dashboard'}
            </button>
          </form>

          {/* Demo Account Switcher */}
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-[13px] font-medium text-gray-600">
              Demo doctor accounts (each sees only their assigned patients):
            </p>
            <div className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-[#F9FAFB]">
              {demoDoctors.map((doc) => {
                const selected = email.toLowerCase() === doc.email.toLowerCase();
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => selectDemoDoctor(doc)}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors duration-150 first:rounded-t-xl last:rounded-b-xl ${
                      selected ? 'bg-violet-50/80' : 'hover:bg-gray-100/70'
                    }`}
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-gray-900">{doc.name}</p>
                      <p className="text-[13px] text-gray-500">{doc.email}</p>
                    </div>
                    <span
                      className={`text-[13px] font-medium ${
                        selected ? 'text-[#6D28D9]' : 'text-gray-400'
                      }`}
                    >
                      {selected ? 'Selected' : 'Use'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
