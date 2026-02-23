
import React, { useEffect, useState } from 'react';
import { FeedService } from '../services/feed.service';
import { FeedPost } from '../types';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CommunityPage: React.FC = () => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'global' | 'following'>('global');
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    loadFeed();
  }, [tab]);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const data = await FeedService.getFeed(tab);
      setPosts(data);
    } catch (error) {
      console.error("Failed to load feed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string, isLiked: boolean) => {
    // Optimistic Update
    setPosts(current => current.map(p => {
      if (p.id === postId) {
        const currentMetrics = p.metrics || { likes: 0, comments: 0, views: 0 };
        return {
          ...p,
          isLiked: !isLiked,
          metrics: {
            ...currentMetrics,
            likes: isLiked ? Math.max(0, currentMetrics.likes - 1) : currentMetrics.likes + 1
          }
        };
      }
      return p;
    }));

    try {
      if (isLiked) {
        await FeedService.unlikePost(postId);
      } else {
        await FeedService.likePost(postId);
      }
    } catch (error) {
      console.error("Failed to toggle like", error);
      // Revert on error could be implemented here
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in-up">
      <header className="mb-8 border-b border-white/10 pb-4">
        <h1 className="text-3xl font-bold mb-4 font-display text-white">{t('community.title')}</h1>
        <div className="flex gap-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setTab('global')}
            className={`pb-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${tab === 'global' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            {t('community.trending')}
          </button>
          <button
            onClick={() => setTab('following')}
            className={`pb-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${tab === 'following' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            {t('community.following')}
          </button>
          <button
            onClick={() => navigate('/community/create-post')}
            className="pb-3 border-b-2 border-transparent text-gray-500 text-sm hover:text-primary transition-all whitespace-nowrap ml-auto flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">add_circle</span>
            {t('community.createPost')}
          </button>
        </div>
      </header>

      {loading ? (
        <div className="text-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-10 text-gray-500">{t('community.noPostsFound')}</div>
      ) : (
        posts.map(post => (
          <article key={post.id} className="glass-panel rounded-[2rem] p-6 mb-6 hover:shadow-[0_0_30px_rgba(6,239,208,0.1)] transition-shadow duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <Link to={`/profile/${post.author.id}`} className="hover:opacity-80 transition-opacity">
                  <img
                    alt={post.author.fullName}
                    className="w-12 h-12 rounded-full border-2 border-white/20 object-cover"
                    src={post.author.avatarUrl || "https://picsum.photos/seed/user/200/200"}
                  />
                </Link>
                <div>
                  <Link to={`/profile/${post.author.id}`} className="hover:underline decoration-white/30">
                    <h3 className="font-bold text-white">{post.author.fullName}</h3>
                  </Link>
                  <div className="text-xs text-gray-400">{post.author.headline || t('community.member')} • {new Date(post.time || Date.now()).toLocaleDateString()}</div>
                </div>
              </div>
              <button className="text-gray-500 hover:text-white transition-colors">
                <span className="material-icons-outlined">more_horiz</span>
              </button>
            </div>

            <p className="text-gray-200 mb-4 leading-relaxed whitespace-pre-wrap">{post.content}</p>

            {/* Course Promotion / Swap Button */}
            {(post.courseId || (post.linkUrl && post.linkUrl.includes('/#/course/'))) && (
              <div className="mb-6">
                {post.swapLink ? (
                  <a
                    href={post.linkUrl || `/#/course/${post.courseId}`}
                    className="flex items-center gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 transition-all group w-full sm:w-auto self-start"
                  >
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl text-yellow-500">swap_horiz</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-white group-hover:text-yellow-300 transition-colors">{t('community.swapAvailableTitle')}</h4>
                      <p className="text-xs text-gray-400">{t('community.swapAvailableSubtitle')}</p>
                    </div>
                    <span className="material-symbols-outlined text-xl text-yellow-500 group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </a>
                ) : (
                  <a
                    href={post.linkUrl || `/#/course/${post.courseId}`}
                    className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 transition-all group w-full sm:w-auto self-start"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl">school</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-white group-hover:text-primary transition-colors">{t('community.checkCourseTitle')}</h4>
                      <p className="text-xs text-gray-400">{t('community.checkCourseSubtitle')}</p>
                    </div>
                    <span className="material-symbols-outlined text-xl group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </a>
                )}
              </div>
            )}

            {post.mediaUrl && post.type === 'IMAGE' && (
              <div className="rounded-2xl overflow-hidden mb-4 border border-white/10">
                <img alt="Post Info" src={post.mediaUrl} className="w-full object-cover max-h-96" />
              </div>
            )}
            {post.mediaUrl && post.type === 'VIDEO' && (
              <div className="rounded-2xl overflow-hidden mb-4 border border-white/10 bg-black">
                <video controls className="w-full max-h-96 object-contain">
                  <source src={post.mediaUrl} type="video/mp4" />
                  {t('community.videoNotSupported')}
                </video>
              </div>
            )}

            <div className="flex items-center space-x-6 text-gray-400 pt-2 border-t border-white/5">
              <button
                onClick={() => handleLike(post.id, !!post.isLiked)}
                className={`flex items-center gap-2 transition-colors ${post.isLiked ? 'text-rose-500' : 'hover:text-rose-400'}`}
              >
                <span className={`material-icons-round text-lg`}>{post.isLiked ? 'favorite' : 'favorite_border'}</span>
                {post.metrics?.likes || 0}
              </button>
              <button className="flex items-center gap-2 hover:text-primary transition-colors">
                <span className="material-icons-outlined text-lg">chat_bubble_outline</span>
                {post.metrics?.comments || 0}
              </button>
              <button className="flex items-center gap-2 hover:text-blue-400 transition-colors ml-auto">
                <span className="material-icons-outlined text-lg">share</span>
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
};

export default CommunityPage;
