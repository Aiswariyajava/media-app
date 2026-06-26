import { useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api";
import { useAuth } from "../context/AuthContext";

const PostCard = ({ post, onDelete, onLike, onComment }) => {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLiked = post.likes?.some((like) => like?.toString() === user?._id);
  const isOwner = post.user?._id === user?._id || post.user === user?._id;

  const handleLike = async () => {
    try {
      await axiosInstance.put(`/post/like/${post._id}`);
      const updatedLikes = isLiked
        ? post.likes.filter((likeId) => likeId?.toString() !== user._id)
        : [...(post.likes || []), user._id];
      onLike && onLike(post._id, updatedLikes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await axiosInstance.post(`/post/comment/${post._id}`, {
        text: commentText,
      });
      onComment && onComment(post._id, res.data.comments || res.data);
      setCommentText("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axiosInstance.delete(`/post/${post._id}`);
      onDelete && onDelete(post._id);
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="post-card" id={`post-${post._id}`}>
      {/* Header */}
      <div className="post-header">
        <Link
          to={`/profile/${post.user?.username}`}
          className="post-author-link"
        >
          <div className="post-avatar">
            {post.user?.profileimg ? (
              <img src={post.user.profileimg} alt={post.user.username} />
            ) : (
              <span>{post.user?.username?.[0]?.toUpperCase()}</span>
            )}
          </div>
          <div className="post-meta">
            <span className="post-username">{post.user?.username}</span>
            <span className="post-date">{formatDate(post.createdAt)}</span>
          </div>
        </Link>
        {isOwner && (
          <button
            id={`delete-post-${post._id}`}
            className="btn-delete"
            onClick={handleDelete}
            title="Delete post"
          >
            🗑
          </button>
        )}
      </div>

      {/* Content */}
      <p className="post-text">{post.text}</p>
      {post.img && (
        <div className="post-image-wrap">
          <img src={post.img} alt="post" className="post-image" />
        </div>
      )}

      {/* Actions */}
      <div className="post-actions">
        <button
          id={`like-btn-${post._id}`}
          className={`action-btn like-btn ${isLiked ? "liked" : ""}`}
          onClick={handleLike}
        >
          {isLiked ? "❤️" : "🤍"}{" "}
          <span>{post.likes?.length || 0}</span>
        </button>
        <button
          id={`comment-toggle-${post._id}`}
          className="action-btn comment-btn"
          onClick={() => setShowComments(!showComments)}
        >
          💬 <span>{post.comments?.length || 0}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          <div className="comments-list">
            {post.comments?.length === 0 && (
              <p className="no-comments">No comments yet. Be the first!</p>
            )}
            {post.comments?.map((c, idx) => (
              <div className="comment-item" key={c._id || idx}>
                {typeof c.user === "object" && c.user?.username ? (
                  <Link
                    to={`/profile/${c.user.username}`}
                    className="comment-author"
                  >
                    {c.user.username}
                  </Link>
                ) : (
                  <span className="comment-author">
                    {typeof c.user === "string" ? c.user : "Unknown"}
                  </span>
                )}
                <span className="comment-text">{c.text}</span>
              </div>
            ))}
          </div>
          <form className="comment-form" onSubmit={handleComment}>
            <input
              id={`comment-input-${post._id}`}
              className="comment-input"
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={submitting}
            />
            <button
              id={`comment-submit-${post._id}`}
              type="submit"
              className="btn-comment-submit"
              disabled={submitting}
            >
              {submitting ? "..." : "Send"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostCard;
