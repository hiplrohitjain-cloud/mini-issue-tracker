import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Camera, KeyRound, Trash2, X } from "lucide-react";

import {
  changeMyPassword,
  deleteMyProfileImage,
  updateMyProfile,
} from "../api/auth.api";
import { getApiErrorMessage, resolveAssetUrl } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/common/PasswordInput";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError("");

    try {
      setSavingProfile(true);

      const payload = new FormData();
      payload.append("name", name);
      if (phone) {
        payload.append("phone", phone);
      }
      if (selectedFile) {
        payload.append("profileImage", selectedFile);
      }

      const response = await updateMyProfile(payload);
      const updatedUser =
        response.data?.data?.user ?? response.data?.data;

      updateUser(updatedUser);
      clearSelectedFile();

      toast.success("Profile updated successfully");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to update profile");
      setProfileError(message);
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteImage = async () => {
    try {
      setRemovingImage(true);
      const response = await deleteMyProfileImage();
      const updatedUser =
        response.data?.data?.user ?? response.data?.data;

      updateUser(updatedUser);
      clearSelectedFile();
      toast.success("Profile image removed successfully");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to remove profile image")
      );
    } finally {
      setRemovingImage(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");

    try {
      setChangingPassword(true);
      const response = await changeMyPassword(passwordForm);
      toast.success(
        response.data?.message ||
          "Password changed successfully. Please log in again."
      );
      await logout();
      navigate("/login");
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to change password");
      setPasswordError(message);
      toast.error(message);
    } finally {
      setChangingPassword(false);
    }
  };

  const displayedAvatar = previewUrl || resolveAssetUrl(user?.profileImage);
  const initial = (user?.name || user?.email || "U").charAt(0).toUpperCase();

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your account details, photo, and password.</p>
        </div>
      </div>

      <div className="profile-grid">
        <form className="profile-form" onSubmit={handleProfileSubmit} noValidate>
          <h2>Profile Details</h2>

          <div className="avatar-upload-row">
            <div className="avatar-circle large">
              {displayedAvatar ? (
                <img src={displayedAvatar} alt={user?.name || "Profile"} />
              ) : (
                <span>{initial}</span>
              )}
            </div>

            <div className="avatar-upload-actions">
              <label className="upload-btn">
                <Camera size={16} />
                {user?.profileImage || selectedFile
                  ? "Change Photo"
                  : "Upload Photo"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  hidden
                />
              </label>

              {selectedFile && (
                <button
                  type="button"
                  className="button-secondary inline-btn"
                  onClick={clearSelectedFile}
                >
                  <X size={14} />
                  Cancel Selection
                </button>
              )}

              {!selectedFile && user?.profileImage && (
                <button
                  type="button"
                  className="button-danger inline-btn"
                  disabled={removingImage}
                  onClick={handleDeleteImage}
                >
                  <Trash2 size={14} />
                  {removingImage ? "Removing..." : "Remove Photo"}
                </button>
              )}
            </div>
          </div>

          <label>Full Name</label>
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setProfileError("");
            }}
            minLength={2}
            maxLength={100}
            required
          />

          <label>Email</label>
          <input value={user?.email || ""} disabled />

          <label>Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              setProfileError("");
            }}
            placeholder="Enter phone number"
            minLength={7}
            maxLength={20}
            required
          />

          {profileError && <p className="form-error">{profileError}</p>}

          <button disabled={savingProfile}>
            {savingProfile ? "Updating..." : "Update Profile"}
          </button>
        </form>

        <form className="profile-form" onSubmit={handlePasswordSubmit} noValidate>
          <div className="section-title-row">
            <KeyRound size={18} />
            <h2>Change Password</h2>
          </div>

          <label>Current Password</label>
          <PasswordInput
            value={passwordForm.currentPassword}
            onChange={(event) => {
              setPasswordForm({
                ...passwordForm,
                currentPassword: event.target.value,
              });
              setPasswordError("");
            }}
            placeholder="Enter current password"
            required
          />

          <label>New Password</label>
          <PasswordInput
            minLength={8}
            maxLength={72}
            value={passwordForm.newPassword}
            onChange={(event) => {
              setPasswordForm({
                ...passwordForm,
                newPassword: event.target.value,
              });
              setPasswordError("");
            }}
            placeholder="Enter new password (min 8 chars)"
            required
          />

          <label>Confirm Password</label>
          <PasswordInput
            minLength={8}
            maxLength={72}
            value={passwordForm.confirmPassword}
            onChange={(event) => {
              setPasswordForm({
                ...passwordForm,
                confirmPassword: event.target.value,
              });
              setPasswordError("");
            }}
            placeholder="Confirm new password"
            required
          />

          {passwordError && <p className="form-error">{passwordError}</p>}

          <button disabled={changingPassword}>
            {changingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </section>
  );
}
