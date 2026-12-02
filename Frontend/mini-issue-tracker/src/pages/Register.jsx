import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Camera, X } from "lucide-react";

import { registerUser } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";
import PasswordInput from "../components/common/PasswordInput";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProfileImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProfileImage(null);
    setPreviewUrl("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      const payload = new FormData();
      payload.append("name", form.name);
      payload.append("email", form.email);
      payload.append("phone", form.phone);
      payload.append("password", form.password);
      if (profileImage) {
        payload.append("profileImage", profileImage);
      }

      const response = await registerUser(payload);

      toast.success(
        response.data?.message ||
          "Registration successful. Please verify your email."
      );

      setForm({ name: "", email: "", phone: "", password: "" });
      clearImage();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Create Account</h1>
        <p>Register to start managing your tasks.</p>

        <div className="avatar-upload-row">
          <div className="avatar-circle large">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" />
            ) : (
              <span>{form.name ? form.name.charAt(0).toUpperCase() : "U"}</span>
            )}
          </div>

          <div className="avatar-upload-actions">
            <label className="upload-btn">
              <Camera size={16} />
              {profileImage ? "Change Photo" : "Upload Photo (Optional)"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                hidden
              />
            </label>

            {profileImage && (
              <button
                type="button"
                className="button-secondary inline-btn"
                onClick={clearImage}
              >
                <X size={14} />
                Remove
              </button>
            )}
          </div>
        </div>

        <label>Full Name</label>
        <input
          value={form.name}
          onChange={(event) =>
            setForm({ ...form, name: event.target.value })
          }
          placeholder="Enter your name"
          minLength={2}
          maxLength={100}
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(event) =>
            setForm({ ...form, email: event.target.value })
          }
          placeholder="Enter your email"
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          value={form.phone}
          onChange={(event) =>
            setForm({ ...form, phone: event.target.value })
          }
          placeholder="+91 9876543210"
          minLength={7}
          maxLength={20}
          required
        />

        <label>Password</label>
        <PasswordInput
          minLength={8}
          maxLength={72}
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
          placeholder="Create a password (min 8 chars)"
          required
        />

        <button disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="auth-footer">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
