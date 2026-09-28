import { useEffect, useState } from "react";
import { Landmark, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signIn, pingApi, isApiOffline } from "../lib/storage";
import ApiOffline from "../components/ApiOffline";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(isApiOffline);
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/dashboard";

  useEffect(() => {
    pingApi().then((up) => setOffline(!up));
  }, []);

  async function retryConnection() {
    setChecking(true);
    const up = await pingApi();
    setOffline(!up);
    if (up) setError("");
    setChecking(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(email, password, remember);

      // An unconfirmed address uses the registration confirmation screen.
      if (result.verification_required) {
        navigate("/verify-email", { replace: true });
        return;
      }

      // Every successful password check now sends an OTP to the account email.
      if (result.login_otp_required) {
        navigate("/verify-login", { replace: true, state: { from } });
        return;
      }

      navigate(from, { replace: true });
    } catch (err) {
      setOffline(Boolean(err.offline));
      if (!err.offline) setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="bg-white p-4 flex items-center gap-3 shadow-sm relative z-2">
        <Landmark size={50} strokeWidth={2} className="p-3 rounded-2xl bg-purple-800 text-white" />
        <h1 className="text-2xl font-bold text-purple-600">ComplainKendra</h1>
      </div>

      <div className="flex justify-center items-start pt-10 px-4">
        <div className="flex flex-col items-center w-full max-w-md">
          <div className="bg-purple-500 rounded-4xl shadow-lg w-full pt-30 pb-24 px-8 flex flex-col items-center relative -top-30 z-1">
            <div className="bg-white/10 border border-white/30 rounded-2xl p-3 mb-4">
              <Landmark size={40} strokeWidth={2} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">ComplainKendra</h2>
            <p className="text-white/80 mt-1">Welcome back, citizen.</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-4xl shadow-lg w-full p-8 -mt-16 relative z-3 -top-30">
            <label className="text-xs font-semibold text-gray-500 tracking-wide">EMAIL ADDRESS</label>
            <div className="flex items-center gap-2 border border-gray-200 bg-purple-50 rounded-lg p-3 mt-1 mb-4">
              <Mail size={18} className="text-purple-500" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="w-full outline-none bg-transparent" />
            </div>

            <label className="text-xs font-semibold text-gray-500 tracking-wide">PASSWORD</label>
            <div className="flex items-center gap-2 border border-gray-200 bg-purple-50 rounded-lg p-3 mt-1 mb-4">
              <Lock size={18} className="text-purple-500" />
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full outline-none bg-transparent" />
              <button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
              </button>
            </div>

            <div className="flex justify-between items-center mb-6 text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Remember me
              </label>
              <Link to="/forgotPassword" className="text-purple-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            {offline && <ApiOffline onRetry={retryConnection} retrying={checking} />}
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

            <button type="submit" disabled={submitting || offline} className="w-full bg-purple-500 text-white p-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-60">
              {submitting ? "Checking..." : "Sign In →"}
            </button>
          </form>

          <p className="text-center text-gray-600 relative -top-25">
            Don't have an account?{" "}
            <Link to="/signup" className="text-purple-600 font-semibold hover:underline">
              Sign up now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
