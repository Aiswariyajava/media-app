import { useState, useEffect } from "react";
import axiosInstance from "../api";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newPost, setNewPost] = useState({ text: "", img: "" });
  const [posting, setPosting] = useState(false);

  const fetchPosts = async () => {
    try {
      const res = await axiosInstance.post("/post/getall");
      setPosts(res.data);
    } catch (err) {
      setError("Failed to load posts.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?._id) {
      setPosts([]);
      setLoading(false);
      return;
    }

    fetchPosts();
  }, [user?._id, user?.username, user?.profileimg, user?.coverimg]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.text.trim()) return;
    setPosting(true);
    try {
      const res = await axiosInstance.post("/post", newPost);
      setPosts((prevPosts) => [{ ...res.data, user }, ...prevPosts]);
      setNewPost({ text: "", img: "" });
    } catch (err) {
      setError("Failed to create post.");
    } finally {
      setPosting(false);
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

  return (
    <div className="page home-page">
      {/* Create Post */}
      <div className="create-post-card">
        <div className="create-post-avatar">
          {user?.username?.[0]?.toUpperCase()}
        </div>
        <form
          id="create-post-form"
          className="create-post-form"
          onSubmit={handleCreatePost}
        >
          <textarea
            id="post-text-input"
            className="post-textarea"
            placeholder={`What's on your mind, ${user?.username}?`}
            value={newPost.text}
            onChange={(e) => setNewPost({ ...newPost, text: e.target.value })}
            rows={3}
          />
          <div className="create-post-footer">
            <input
              id="post-img-input"
              type="url"
              className="form-input img-url-input"
              placeholder="Image URL (optional)"
              value={newPost.img}
              onChange={(e) => setNewPost({ ...newPost, img: e.target.value })}
            />
            <button
              id="post-submit-btn"
              type="submit"
              className="btn-primary"
              disabled={posting || !newPost.text.trim()}
            >
              {posting ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>

      {/* Feed */}
      <div className="feed-header">
        <h2>Your Feed</h2>
        <button id="refresh-feed-btn" className="btn-refresh" onClick={fetchPosts}>
          ↻ Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="posts-loader">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-avatar"></div>
              <div className="skeleton-content">
                <div className="skeleton skeleton-line short"></div>
                <div className="skeleton skeleton-line"></div>
                <div className="skeleton skeleton-line medium"></div>
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No posts yet</h3>
          <p>Be the first to share something!</p>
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
  );
};

export default Home;
