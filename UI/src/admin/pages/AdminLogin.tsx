import { ArrowRight, Camera, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthServices } from "../services/authService";
import { useEffect } from "react";
const AdminLogin = () => {
  const autService = new AuthServices();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("admin@admin.com");
  const [password, setPassword] = useState("Admin@123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  const redirectPath = location.state?.from?.pathname || "/admin/dashboard";

  useEffect(() => {
    (async () => {
      try {
        setIsAuthenticated(await autService.isAdminAuthenticated());
      } catch {
        setIsAuthenticated(false);
      }
    })();
  }, []);
  // Validate fields
  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle login

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    setError("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      const result = await autService.loginAdmin(email, password, rememberMe);

      if (result.success) {
        navigate(redirectPath || "/admin/dashboard", { replace: true });
      } else {
        setError(result.message || "Invalid email or password");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Already logged in? Go to dashboard
  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left image section */}
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=85&w=1400"
            alt="Professional photography camera"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/20" />

          <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
            <Link to="/" className="flex w-fit items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 text-black">
                <Camera size={26} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-wide">
                  Lens<span className="text-amber-400">Studio</span>
                </h1>
                <p className="text-xs tracking-[0.3em] text-white/60">CAPTURE MOMENTS</p>
              </div>
            </Link>

            <div className="max-w-xl pb-8">
              <span className="mb-5 inline-block rounded-full border border-amber-400/50 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
                Admin Portal
              </span>

              <h2 className="text-5xl font-bold leading-tight xl:text-6xl">
                Every moment has a story.
                <span className="text-amber-400"> Manage yours.</span>
              </h2>

              <p className="mt-6 max-w-md leading-7 text-white/65">
                Manage bookings, organize photography collections, publish stories, and keep your
                studio running smoothly.
              </p>

              <div className="mt-10 flex items-center gap-3 text-sm text-white/70">
                <ShieldCheck className="text-amber-400" size={20} />
                Secure-looking demo admin interface
              </div>
            </div>

            <p className="text-xs text-white/45">
              © {new Date().getFullYear()} LensStudio. All rights reserved.
            </p>
          </div>
        </div>

        {/* Right login section */}
        <div className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <Link to="/" className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-black">
                <Camera size={24} />
              </div>

              <h1 className="text-xl font-bold">
                Lens<span className="text-amber-400">Studio</span>
              </h1>
            </Link>

            <div className="mb-9">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">
                Welcome back
              </p>

              <h2 className="text-3xl font-bold sm:text-4xl">Admin Login</h2>

              <p className="mt-3 text-sm leading-6 text-white/50">
                Enter your administrator credentials to access your dashboard.
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-white/80">
                  Email Address
                </label>

                <div
                  className={`flex items-center gap-3 rounded-xl border bg-[#1C1C1C] px-4 transition ${
                    errors.email
                      ? "border-red-500"
                      : "border-white/10 focus-within:border-amber-400"
                  }`}
                >
                  <Mail size={19} className="text-white/40" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        email: "",
                      }));
                      setError("");
                    }}
                    placeholder="admin@lensstudio.com"
                    autoComplete="username"
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-white/30"
                  />
                </div>

                {errors.email && <p className="mt-2 text-xs text-red-400">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-white/80">Password</label>

                <div
                  className={`flex items-center gap-3 rounded-xl border bg-[#1C1C1C] px-4 transition ${
                    errors.password
                      ? "border-red-500"
                      : "border-white/10 focus-within:border-amber-400"
                  }`}
                >
                  <LockKeyhole size={19} className="text-white/40" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        password: "",
                      }));
                      setError("");
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-white/30"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-white/40 transition hover:text-amber-400"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && <p className="mt-2 text-xs text-red-400">{errors.password}</p>}
              </div>

              {/* Remember me */}
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-white/60">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-amber-400"
                  />
                  Remember me
                </label>

                <span className="text-xs text-white/35">Demo authentication</span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-amber-400 px-6 py-4 font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {/* Demo credentials */}
            <div className="mt-8 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-400">
                Demo Login Credentials
              </p>

              <p className="text-sm text-white/65">
                Email: <span className="text-white">admin@lensstudio.com</span>
              </p>

              <p className="mt-1 text-sm text-white/65">
                Password: <span className="text-white">Admin@123</span>
              </p>
            </div>

            <div className="mt-8 text-center">
              <Link to="/" className="text-sm text-white/50 transition hover:text-amber-400">
                ← Back to LensStudio website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
