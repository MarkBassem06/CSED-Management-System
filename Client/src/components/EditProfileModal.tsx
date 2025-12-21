import { useState, useEffect } from "react";
import apiRequest from "../apiRequest/apiRequest";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any; // The current user object
  onUpdateSuccess: () => void; // Callback to refresh user data in App.tsx
}

export default function EditProfileModal({ isOpen, onClose, user, onUpdateSuccess }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    username: "",
    avatar: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load current user data when modal opens
  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        username: user.username || "",
        avatar: user.avatar || "",
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setError(null);
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // 1. Validation
    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmPassword) {
        setError("New passwords do not match.");
        setLoading(false);
        return;
      }
      if (!formData.oldPassword) {
        setError("Please enter your old password to confirm changes.");
        setLoading(false);
        return;
      }
      // Note: Ideally, the backend should verify 'oldPassword' is correct.
    }

    try {
      // 2. Prepare Payload
      // We only send the password if the user actually typed a new one.
      const payload: any = {
        username: formData.username,
        avatar: formData.avatar,
        email: user.email, // Include email if required by backend, even if not editing
      };

      if (formData.newPassword) {
        payload.password = formData.newPassword;
      }

      // 3. API Call
      // Assuming route is /users/updateProfile/:id based on your previous file structure
      await apiRequest.put(`/users/updateProfile/${user.id}`, payload);

      onUpdateSuccess(); // Refresh data in parent
      onClose(); // Close modal
      alert("Profile updated successfully!");

    } catch (err: any) {
      console.error("Update failed", err);
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-[#1e1e1e] border border-white/10 rounded-2xl shadow-2xl p-6 animate-fade-in">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Edit Profile</h2>
          <button onClick={onClose} className="text-text-muted-dark hover:text-white transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Avatar Preview & Edit */}
          <div className="flex flex-col items-center gap-3 mb-4">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary-dark bg-surface-dark flex items-center justify-center">
               {formData.avatar ? (
                 <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
               ) : (
                 <span className="text-2xl font-bold text-white">{formData.username.charAt(0).toUpperCase()}</span>
               )}
            </div>
            <div className="w-full">
                <label className="text-xs text-text-muted-dark block mb-1">Avatar URL</label>
                <input 
                    type="text" 
                    name="avatar"
                    value={formData.avatar}
                    onChange={handleChange}
                    className="w-full bg-input-dark border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-dark outline-none"
                    placeholder="https://..."
                />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="text-xs text-text-muted-dark block mb-1">Username</label>
            <input 
              type="text" 
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full bg-input-dark border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-dark outline-none"
            />
          </div>

          <div className="h-px bg-white/5 my-4"></div>

          {/* Password Section */}
          <div className="space-y-3">
             <h3 className="text-sm font-semibold text-white">Change Password</h3>
             
             <div>
                <label className="text-xs text-text-muted-dark block mb-1">Old Password</label>
                <input 
                  type="password" 
                  name="oldPassword"
                  value={formData.oldPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  className="w-full bg-input-dark border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-dark outline-none"
                />
             </div>

             <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-xs text-text-muted-dark block mb-1">New Password</label>
                    <input 
                    type="password" 
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    className="w-full bg-input-dark border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-dark outline-none"
                    />
                </div>
                <div>
                    <label className="text-xs text-text-muted-dark block mb-1">Confirm New</label>
                    <input 
                    type="password" 
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-input-dark border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-dark outline-none"
                    />
                </div>
             </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 px-4 py-2 bg-primary-dark hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}