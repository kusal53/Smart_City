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

