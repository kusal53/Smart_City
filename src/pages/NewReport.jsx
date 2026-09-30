import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X, MapPin, Camera, Image as ImageIcon } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { getUser, addReport, readImageFile, CATEGORIES } from "../lib/storage";

const MAX_PHOTOS = 4;

function NewReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = getUser();

  const requested = searchParams.get("category");
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES.some((c) => c.key === requested) ? requested : "road");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [location, setLocation] = useState([user.area, user.ward].filter(Boolean).join(", ") || user.ward);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const cameraInput = useRef(null);
  const galleryInput = useRef(null);

  const step = title.trim() && location.trim() ? 3 : title.trim() ? 2 : 1;

  // Clear a validation message as soon as the reporter starts fixing it.
  function edit(setter) {
    return (e) => {
      setter(e.target.value);
      setError("");
    };
  }

  async function handleFiles(e) {
    const files = [...e.target.files];
    e.target.value = "";
    if (files.length === 0) return;
    setError("");
    try {
      const added = [];
      for (const file of files.slice(0, MAX_PHOTOS - photos.length)) {
        added.push(await readImageFile(file));
      }
      setPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit() {
    setError("");
    if (!title.trim()) return setError("Give your report a short title.");
    if (title.trim().length < 6) return setError("The title is too short to be useful to an officer.");
    if (!description.trim()) return setError("Describe the issue so officers can act on it.");
    if (!location.trim()) return setError("Add the location of the issue.");

    setSubmitting(true);
    try {
      const report = await addReport({
        category: selectedCategory,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        photos,
      });
      navigate(`/comment/${report.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 min-w-0 flex justify-center p-6 pb-24 md:pb-6">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/dashboard")} aria-label="Cancel" className="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center">
                <X size={18} />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">New Report</h1>
            </div>
          </div>

          {/* Step indicator */}
          <p className="text-xs font-bold tracking-wide text-purple-700 mb-2">STEP {step} OF 3</p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full mb-8">
            <div className="h-1.5 bg-purple-700 rounded-full transition-all" style={{ width: `${(step / 3) * 100}%` }} />
          </div>

