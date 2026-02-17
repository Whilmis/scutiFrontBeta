import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FeedService } from '../services/feed.service';

const CreatePostPage: React.FC = () => {
  const navigate = useNavigate();
  const [postType, setPostType] = useState<'general' | 'swap'>('swap');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePublish = async () => {
    if (!content.trim()) return;
    setLoading(true);
    try {
      await FeedService.createPost({
        content,
        type: 'TEXT', // Defaulting to text for now. Enhanced UI could allow selecting type.
        // mediaUrl could be added here if upload is implemented
      });
      navigate('/community');
    } catch (error) {
      console.error("Failed to create post", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 lg:px-10 lg:py-12 animate-fade-in-up space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
            <Link className="hover:text-primary transition-colors" to="/community">Community</Link>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
            <span className="text-gray-300">Create Post</span>
          </nav>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">Create New Post</h1>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors group">
          <span className="material-symbols-outlined text-xl group-hover:rotate-12 transition-transform">draft</span>
          Save Draft
        </button>
      </div>

      <div className="glass-panel rounded-3xl p-6 lg:p-8 space-y-8">
        {/* Post Type Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Post Type</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setPostType('general')}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${postType === 'general' ? 'tab-active' : 'tab-inactive'}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${postType === 'general' ? 'bg-primary/20' : 'bg-white/5'}`}>
                <span className={`material-symbols-outlined ${postType === 'general' ? 'text-primary' : 'text-gray-400'}`}>campaign</span>
              </div>
              <div className="text-left">
                <span className="block font-bold text-sm">General Update</span>
                <span className="text-[10px] opacity-60">Share news or general thoughts</span>
              </div>
            </button>
            <button
              onClick={() => setPostType('swap')}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${postType === 'swap' ? 'tab-active' : 'tab-inactive'}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${postType === 'swap' ? 'bg-primary/20' : 'bg-white/5'}`}>
                <span className={`material-symbols-outlined ${postType === 'swap' ? 'text-primary' : 'text-gray-400'}`}>swap_horiz</span>
              </div>
              <div className="text-left">
                <span className="block font-bold text-sm">Swap Request</span>
                <span className="text-[10px] opacity-60">Offer skills for knowledge exchange</span>
              </div>
            </button>
          </div>
        </div>

        {/* Conditional Skill Fields */}
        {postType === 'swap' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
            <div className="space-y-3">
              <label className="text-xs font-semibold text-gray-400 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-sm">bolt</span>
                Offering Skill
              </label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-sm"
                placeholder="e.g., Python Basics, UI Design"
                type="text"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-semibold text-gray-400 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-sm">search</span>
                Looking For Skill
              </label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-sm"
                placeholder="e.g., Public Speaking, React"
                type="text"
              />
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Content</label>
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden focus-within:border-primary/50 transition-all">
            <div className="flex items-center gap-2 p-3 border-b border-white/5 bg-white/5">
              <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"><span className="material-symbols-outlined text-lg">format_bold</span></button>
              <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"><span className="material-symbols-outlined text-lg">format_italic</span></button>
              <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"><span className="material-symbols-outlined text-lg">format_list_bulleted</span></button>
              <div className="w-px h-5 bg-white/10 mx-1"></div>
              <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"><span className="material-symbols-outlined text-lg">link</span></button>
              <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"><span className="material-symbols-outlined text-lg">sentiment_satisfied</span></button>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-transparent border-none p-5 text-white placeholder-gray-600 focus:ring-0 resize-none text-lg"
              placeholder="Tell the community what's on your mind..."
              rows={6}
            ></textarea>
          </div>
        </div>

        {/* Attachments Area */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Attachments</label>
          <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center hover:border-primary/30 hover:bg-white/5 transition-all cursor-pointer group">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-2xl">cloud_upload</span>
            </div>
            <p className="text-sm text-gray-400"><span className="text-white font-medium">Click to upload</span> or drag and drop</p>
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-bold">PNG, JPG or MP4 (max. 100MB)</p>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6 border-t border-white/5">
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Visibility</label>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 hover:text-white hover:border-white/20 transition-all">
                  <span className="material-symbols-outlined text-lg">public</span>
                  Public
                  <span className="material-symbols-outlined text-sm">expand_more</span>
                </button>
                <div className="text-[10px] text-gray-500 italic">Visible to all users</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/community')}
              className="px-6 py-3 text-sm font-bold text-gray-400 hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handlePublish}
              disabled={loading}
              className={`px-8 py-3 bg-primary text-scuti-dark font-bold rounded-xl shadow-[0_0_20px_rgba(6,249,212,0.3)] hover:shadow-[0_0_30px_rgba(6,249,212,0.5)] hover:scale-[1.02] transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? 'Publishing...' : 'Publish Post'}
            </button>
          </div>
        </div>
      </div>

      {/* Pro-tip Box */}
      <div className="flex items-center gap-4 p-5 rounded-2xl bg-primary/5 border border-primary/20">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-primary">
          <span className="material-symbols-outlined">lightbulb</span>
        </div>
        <div className="text-sm">
          <p className="text-white font-bold">Pro-tip for Swap Requests</p>
          <p className="text-gray-400 text-xs">Be specific about your skills. Posts with clear outcomes receive 3x more exchange offers.</p>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPage;
