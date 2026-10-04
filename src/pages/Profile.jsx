import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Mail, Lock, BadgeCheck, Trash2, ChevronRight, Pencil, User, Smartphone, MapPin } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Modal from "../components/Modal";
import { getUser, fullName, initials, updateUser, deleteAccount, readImageFile, getWards, nameProblem, mobileProblem } from "../lib/storage";

function Profile() {
  const navigate = useNavigate();
  const stored = getUser();
  const [form, setForm] = useState({ first_name: stored.first_name, last_name: stored.last_name, mobile: stored.mobile, area: stored.area, ward_id: stored.ward_id, bio: stored.bio, avatar_url: stored.avatar_url });
  const [wards, setWards] = useState([]);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const photoInput = useRef(null);

  useEffect(() => {
    if (stored.role === "authority") return;
    getWards()
      .then(setWards)
      .catch((err) => setError(err.message));
  }, [stored.role]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setError("");
    if (!form.first_name.trim() || !form.last_name.trim()) return setError("Your first and last name cannot be empty.");

    const problem = nameProblem(form.first_name, form.last_name) || mobileProblem(form.mobile);
    if (problem) return setError(problem);

    setSaving(true);
    try {
      await updateUser({ ...form, ward_id: Number(form.ward_id) });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      update("avatar_url", await readImageFile(file, 300));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    try {
      await deleteAccount();
      navigate("/login", { replace: true });
    } catch (err) {
      setConfirmDelete(false);
      setError(err.message);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Component attached */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 min-w-0 p-6 md:p-10 pb-24 md:pb-10">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} aria-label="Go back" className="text-gray-700">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-bold">Edit Profile</h1>
          </div>
          <button onClick={handleSave} disabled={saving} className="bg-purple-100 text-purple-700 font-semibold px-5 py-2 rounded-full hover:bg-purple-200 disabled:opacity-60">
            {saved ? "Saved" : "Save"}
          </button>
        </div>

