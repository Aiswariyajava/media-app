import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../api";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { username } = useParams();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [error, setError] = useState("");

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const isOwner = user?.username === username;

  useEffect(() => {
    if (!profileImageFile) {
      setProfileImagePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(profileImageFile);
    setProfileImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [profileImageFile]);

  useEffect(() => {
    if (!coverImageFile) {
      setCoverImagePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(coverImageFile);
    setCoverImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [coverImageFile]);

  useEffect(() => {
    setLoadingProfile(true);
    setLoadingPosts(true);
    setError("");

    axiosInstance
      .get(`/users/profile/${username}`)
      .then((res) => {
        setProfile(res.data);
        setEditForm({
          username: res.data.username || "",
          email: res.data.email || "",
          bio: res.data.bio || "",
          profileimg: res.data.profileimg || "",
          coverimg: res.data.coverimg || "",
        });
      })
      .catch(() => setError("User not found."))
      .finally(() => setLoadingProfile(false));

    axiosInstance
      .post(`/post/user/${username}`)
      .then((res) => setPosts(res.data))
      .catch(() => setPosts([]))
      .finally(() => setLoadingPosts(false));
  }, [username]);

 const handleSave = async (e) => {
  e.preventDefault();
  setSaveError("");
  setSaving(true);

  try {
    const formData = new FormData();

    formData.append("username", editForm.username || "");
    formData.append("email", editForm.email || "");
    formData.append("bio", editForm.bio || "");

    if (profileImageFile) {
      formData.append("profileimg", profileImageFile);
    } else if (editForm.profileimg) {
      formData.append("profileimg", editForm.profileimg);
    }

    if (coverImageFile) {
      formData.append("coverimg", coverImageFile);
    } else if (editForm.coverimg) {
      formData.append("coverimg", editForm.coverimg);
    }

    const res = await axiosInstance.put("/users/update", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const updatedUser = res.data.user;

    setProfile(updatedUser);
    if (isOwner) {
      await refreshUser();
    }

    setEditing(false);
    setProfileImageFile(null);
    setCoverImageFile(null);
    setProfileImagePreview("");
    setCoverImagePreview("");

    // 🔥 IMPORTANT: refresh posts
    const postsRes = await axiosInstance.get(
      `/post/user/${updatedUser.username}`
    );
    setPosts(postsRes.data);

    // navigate last (safe order)
    if (updatedUser.username !== username) {
      navigate(`/profile/${updatedUser.username}`);
    }
  } catch (err) {
    setSaveError(err.response?.data?.error || "Update failed.");
  } finally {
    setSaving(false);
  }
};
  const handleDelete = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handleLike = (postId, updatedLikes) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, likes: updatedLikes } : p))
    );
  };

  const handleComment = (postId, updatedComments) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId ? { ...p, comments: updatedComments } : p
      )
    );
  };

  if (loadingProfile) {
    return (
      <div className="page">
        <div className="profile-skeleton">
          <div className="skeleton skeleton-cover"></div>
          <div className="skeleton skeleton-avatar-lg"></div>
          <div className="skeleton skeleton-line short" style={{ margin: "1rem auto" }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>{error}</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="page profile-page">
      {/* Cover + Avatar */}
      <div className="profile-cover-wrap">
        <div
          className="profile-cover"
          style={{
            backgroundImage: coverImagePreview || profile?.coverimg
              ? `url(${coverImagePreview || profile?.coverimg})`
              : "var(--cover-gradient)",
          }}
        ></div>
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            {profileImagePreview || profile?.profileimg ? (
              <img src={profileImagePreview || profile?.profileimg} alt={profile.username} />
            ) : (
              <span>{profile?.username?.[0]?.toUpperCase()}</span>
            )}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="profile-info">
        <div className="profile-top-row">
          <div>
            <h1 className="profile-username">@{profile?.username}</h1>
            <p className="profile-email">{profile?.email}</p>
            {profile?.bio && <p className="profile-bio">{profile.bio}</p>}
          </div>
          {isOwner && (
            <button
              id="edit-profile-btn"
              className="btn-secondary"
              onClick={() => setEditing(!editing)}
            >
              {editing ? "Cancel" : "✏ Edit Profile"}
            </button>
          )}
        </div>

        <div className="profile-stats">
          <div className="stat">
            <span className="stat-value">{posts.length}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat">
            <span className="stat-value">{profile?.followers?.length || 0}</span>
            <span className="stat-label">Followers</span>
          </div>
          <div className="stat">
            <span className="stat-value">{profile?.following?.length || 0}</span>
            <span className="stat-label">Following</span>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <form
          id="edit-profile-form"
          className="edit-profile-form"
          onSubmit={handleSave}
        >
          <h3>Edit Profile</h3>
          {saveError && <div className="alert alert-error">{saveError}</div>}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-username">Username</label>
              <input
                id="edit-username"
                type="text"
                className="form-input"
                value={editForm.username}
                onChange={(e) =>
                  setEditForm({ ...editForm, username: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-email">Email</label>
              <input
                id="edit-email"
                type="email"
                className="form-input"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="edit-bio">Bio</label>
            <textarea
              id="edit-bio"
              className="form-input"
              rows={2}
              placeholder="Tell something about yourself..."
              value={editForm.bio}
              onChange={(e) =>
                setEditForm({ ...editForm, bio: e.target.value })
              }
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-profileimg">Profile Image URL</label>
              <input
                id="edit-profileimg"
                type="url"
                className="form-input"
                placeholder="https://..."
                value={editForm.profileimg || ""}
                onChange={(e) =>
                  setEditForm({ ...editForm, profileimg: e.target.value })
                }
              />
              <input
                id="profile-file"
                type="file"
                accept="image/*"
                className="form-input"
                style={{ marginTop: "0.5rem" }}
                onChange={(e) => setProfileImageFile(e.target.files[0])}
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-coverimg">Cover Image URL</label>
              <input
                id="edit-coverimg"
                type="url"
                className="form-input"
                placeholder="https://..."
                value={editForm.coverimg || ""}
                onChange={(e) =>
                  setEditForm({ ...editForm, coverimg: e.target.value })
                }
              />
              <input
                id="cover-file"
                type="file"
                accept="image/*"
                className="form-input"
                style={{ marginTop: "0.5rem" }}
                onChange={(e) => setCoverImageFile(e.target.files[0])}
              />
            </div>
          </div>
          <button
            id="save-profile-btn"
            type="submit"
            className="btn-primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {/* Posts */}
      <div className="profile-posts">
        <h2 className="section-heading">Posts</h2>
        {loadingPosts ? (
          <div className="posts-loader">
            {[1, 2].map((i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton skeleton-avatar"></div>
                <div className="skeleton-content">
                  <div className="skeleton skeleton-line short"></div>
                  <div className="skeleton skeleton-line"></div>
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✍️</div>
            <h3>No posts yet</h3>
          </div>
        ) : (
          <div className="posts-list">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handleDelete}
                onLike={handleLike}
                onComment={handleComment}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
