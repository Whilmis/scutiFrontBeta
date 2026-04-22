
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { userService } from '../services/user.service';
import { useAuth, User } from '../context/AuthContext';

interface ProfilePageProps {
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onLogout }) => {
  const { user, updateUser } = useAuth();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // State for social features
  const [isFollowing, setIsFollowing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [networkData, setNetworkData] = useState<{ followers: any[]; following: any[]; counts: { followers: number; following: number } } | null>(null);
  const [activeModal, setActiveModal] = useState<'followers' | 'following' | null>(null);

  // Determine if we are viewing our own profile
  const isMe = !userId || (user && userId === user.id);

  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      try {
        let data: User;
        let targetId = userId;

        if (isMe) {
          // Viewing my own profile
          data = await userService.getProfile();
          if (updateUser) updateUser(data);
          targetId = data.id; // Ensure we have the ID for network call
        } else {
          // Viewing someone else's profile
          data = await userService.getUser(userId!);
        }
        setProfile(data);

        // Fetch Network Counts
        if (targetId || data.id) {
          try {
            const netResponse = await userService.getNetwork(targetId || data.id);
            setNetworkData(netResponse);
          } catch (netErr) {
            console.error("Failed to fetch network data", netErr);
          }
        }

        // Contextual: Am I following this person?
        if (!isMe && (data as any).isFollowing !== undefined) {
          setIsFollowing((data as any).isFollowing);
        }

      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [userId, isMe, user?.id]); // specific dependencies

  // Fetch Activity when profile is loaded
  useEffect(() => {
    if (profile?.id) {
      loadActivity(profile.id);
    }
  }, [profile?.id]);

  const loadActivity = async (id: string) => {
    try {
      const acts = await userService.getActivity(id);
      setActivities(acts);
    } catch (err) {
      console.error("Failed to load activity", err);
    }
  };

  const handleFollow = async () => {
    if (!profile?.id) return;
    try {
      if (isFollowing) {
        await userService.unfollowUser(profile.id);
        setIsFollowing(false);
        // Optimistically update counts
        setNetworkData(prev => prev ? ({
          ...prev,
          counts: { ...prev.counts, followers: Math.max(0, prev.counts.followers - 1) }
        }) : null);
      } else {
        await userService.followUser(profile.id);
        setIsFollowing(true);
        // Optimistically update counts
        setNetworkData(prev => prev ? ({
          ...prev,
          counts: { ...prev.counts, followers: prev.counts.followers + 1 }
        }) : null);
      }
    } catch (error) {
      console.error("Failed to follow/unfollow", error);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-white"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div></div>;
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-6">
        <div className="text-center text-white">{t('profile.userNotFound')}</div>
        {isMe && (
          <button
            onClick={onLogout}
            className="px-6 py-2 bg-rose-500/10 text-rose-500 rounded-xl hover:bg-rose-500/20 transition-all font-bold border border-rose-500/30 flex items-center gap-2"
          >
            <span className="material-symbols-outlined">logout</span>
            {t('profile.logout') || 'Logout'}
          </button>
        )}
      </div>
    );
  }

  const rawSkills = (profile as any).skills || (profile as any).userSkills || [];
  const teachingSkills = rawSkills.filter((s: any) => s.intention === 'TEACH' || s.intention === 'teach') || [];
  const learningSkills = rawSkills.filter((s: any) => s.intention === 'LEARN' || s.intention === 'learn') || [];
  const walletBalance = profile.coinsBalance || profile.balance || 0;

  return (
    <div className="max-w-[1600px] mx-auto px-6 lg:px-10 py-10 animate-fade-in-up relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* --- LEFT COLUMN (Sidebar Widgets) --- */}
        <div className="lg:col-span-4 space-y-6">

          {/* 1. User Profile Card */}
          <div className="glass-panel rounded-[2rem] p-8 text-center relative overflow-hidden group border border-white/5">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-blue-900/20 to-primary/10 opacity-50"></div>
            <div className="relative z-10 mt-4">
              <div className="inline-block p-1.5 rounded-full border-2 border-primary/30 group-hover:border-primary transition-all duration-500">
                <img
                  alt={profile.fullName || 'User'}
                  className="w-32 h-32 rounded-full object-cover border-4 border-scuti-dark shadow-2xl"
                  src={profile.avatarUrl || profile.avatar || "https://picsum.photos/seed/profile/400/400"}
                />
              </div>
              <h1 className="text-3xl font-black mt-6 text-white font-display tracking-tight">{profile.fullName || profile.name || 'User'}</h1>
              <p className="text-gray-400 text-sm font-medium">{profile.headline || t('profile.noHeadline')}</p>

              <div className="flex justify-center items-center gap-10 mt-8 mb-2">
                <div
                  className="text-center cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => networkData?.following?.length ? setActiveModal('following') : null}
                >
                  <span className="block text-2xl font-black text-white">
                    {networkData?.counts?.following ?? profile._count?.following ?? 0}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{t('profile.following')}</span>
                </div>
                <div className="w-px h-10 bg-white/10"></div>
                <div
                  className="text-center cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => networkData?.followers?.length ? setActiveModal('followers') : null}
                >
                  <span className="block text-2xl font-black text-white">
                    {networkData?.counts?.followers ?? profile._count?.followers ?? 0}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{t('profile.followers')}</span>
                </div>
              </div>

              {isMe ? (
                <button className="mt-8 w-full py-3.5 rounded-2xl border border-white/10 hover:bg-white/5 text-sm font-bold text-white hover:border-white/30 transition-all uppercase tracking-widest active:scale-95">
                  {t('profile.editProfile')}
                </button>
              ) : (
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <button
                    onClick={handleFollow}
                    className={`py-3.5 rounded-2xl border text-sm font-bold transition-all uppercase tracking-widest active:scale-95 ${isFollowing ? 'border-primary bg-primary/10 text-primary' : 'bg-primary text-scuti-dark border-transparent shadow-[0_0_20px_rgba(6,239,208,0.2)]'}`}
                  >
                    {isFollowing ? t('profile.following') : t('profile.follow')}
                  </button>
                  <button
                    onClick={() => navigate('/messages', { state: { userId: profile.id } })} // Assuming MessagesPage can take this state to start chat
                    className="py-3.5 rounded-2xl border border-white/10 hover:bg-white/5 text-sm font-bold text-white transition-all uppercase tracking-widest active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">chat</span>
                    {t('profile.message')}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2. Wallet/Tokens Card (Only valid for ME) */}
          {isMe && (
            <div className="glass-panel rounded-[2rem] p-8 relative overflow-hidden border border-white/5 bg-gradient-to-br from-primary/20 to-transparent">
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-white font-display">{walletBalance}</h3>
                <p className="text-white/70 text-sm font-medium mb-6">{t('profile.scutiTokens')}</p>
                <div className="flex gap-3">
                  <button className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all">{t('profile.topUp')}</button>
                  <button className="flex-1 py-2.5 border border-white/10 hover:bg-white/5 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all">{t('profile.history')}</button>
                </div>
              </div>
              {/* Decorative wave/svg */}
              <div className="absolute bottom-0 left-0 w-full h-24 opacity-30 pointer-events-none">
                <svg viewBox="0 0 1440 320" className="w-full h-full"><path fill="#0CE9CB" fillOpacity="1" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>
              </div>
            </div>
          )}

          {/* 3. Options / Logout (Only visible for ME) */}
          {isMe && (
            <div className="glass-panel rounded-[2rem] overflow-hidden border border-white/5 divide-y divide-white/5">
              <button className="w-full p-4 flex items-center justify-between text-gray-300 hover:text-white hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-gray-500 group-hover:text-primary transition-colors">share</span>
                  <span className="font-medium text-sm">{t('profile.shareProfile')}</span>
                </div>
                <span className="material-symbols-outlined text-gray-600 text-sm">chevron_right</span>
              </button>
              <button className="w-full p-4 flex items-center justify-between text-gray-300 hover:text-white hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-gray-500 group-hover:text-primary transition-colors">help</span>
                  <span className="font-medium text-sm">{t('profile.helpSupport')}</span>
                </div>
                <span className="material-symbols-outlined text-gray-600 text-sm">chevron_right</span>
              </button>
              <button
                onClick={onLogout}
                className="w-full p-4 flex items-center justify-between text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-rose-500/70 group-hover:text-rose-500 transition-colors">logout</span>
                  <span className="font-medium text-sm">{t('profile.logout')}</span>
                </div>
                <span className="material-symbols-outlined text-rose-500/30 text-sm">chevron_right</span>
              </button>
            </div>
          )}

        </div>

        {/* --- RIGHT COLUMN (Main Content) --- */}
        <div className="lg:col-span-8 space-y-8">

          {/* 1. My Skills Section */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-primary text-2xl">stars</span>
              {isMe ? t('profile.mySkills') : t('profile.skills')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Teaching */}
              <div className="glass-panel p-6 rounded-[2rem]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-white">{t('profile.teaching')}</h3>
                  <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-400">{t('profile.mentor')}</span>
                </div>
                {teachingSkills.length > 0 ? (
                  <div className="space-y-3">
                    {teachingSkills.map((s: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]"></div>
                        <span className="text-gray-300 text-sm">{s.skill?.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">{t('profile.noTeachingSkills')}</p>
                )}
              </div>

              {/* Learning */}
              <div className="glass-panel p-6 rounded-[2rem]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-white">{t('profile.learning')}</h3>
                  <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-yellow-500/80">{t('profile.student')}</span>
                </div>
                {learningSkills.length > 0 ? (
                  <div className="space-y-3">
                    {learningSkills.map((s: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]"></div>
                        <span className="text-gray-300 text-sm">{s.skill?.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">{t('profile.noLearningSkills')}</p>
                )}
              </div>
            </div>
          </div>

          {/* 2. Recent Badges (Placeholder) */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-yellow-500 text-2xl">emoji_events</span>
              {t('profile.recentBadges')}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Static badges for now */}
              <div className="glass-panel p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-3 hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-2xl text-white">star</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{t('profile.earlyAdopter')}</h4>
                  <p className="text-[10px] text-gray-500">{t('profile.joined2023')}</p>
                </div>
              </div>
              {/* ... more badges ... */}
            </div>
          </div>

          {/* 3. Recent Activity */}
          <div className="pb-10">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-purple-400 text-2xl">history</span>
              {t('profile.recentActivity')}
            </h2>
            <div className="glass-panel rounded-[2rem] overflow-hidden p-1">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-gray-500 text-sm">
                  {t('profile.noRecentActivity')}
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {activities.map((act) => (
                    <div key={act.id} className="p-6 hover:bg-white/[0.02] transition-colors flex gap-4">
                      <div className="mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(12,233,203,0.8)]"></div>
                      </div>
                      <div>
                        <h4 className="text-white font-bold text-sm mb-1">
                          {act.type === 'ENROLLED_COURSE' && t('profile.enrolledCourseTitle')}
                          {act.type === 'PUBLISHED_COURSE' && t('profile.publishedCourseTitle')}
                          {act.type === 'FOLLOWED_USER' && t('profile.followedUserTitle')}
                          {act.type === 'CREATED_POST' && t('profile.createdPostTitle')}
                        </h4>
                        <p className="text-gray-400 text-sm mb-2">
                          {act.type === 'ENROLLED_COURSE' && t('profile.enrolledCourseText', { title: (act.metadata as any).courseTitle })}
                          {act.type === 'PUBLISHED_COURSE' && t('profile.publishedCourseText', { title: (act.metadata as any).courseTitle })}
                          {act.type === 'FOLLOWED_USER' && t('profile.followedUserText', { name: (act.metadata as any).targetName })}
                          {act.type === 'CREATED_POST' && t('profile.createdPostText')}
                        </p>
                        <p className="text-[10px] text-gray-600 font-medium uppercase tracking-widest">{new Date(act.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* --- MODAL FOR FOLLOWERS/FOLLOWING --- */}
      {activeModal && networkData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setActiveModal(null)}
          ></div>

          {/* Modal Content */}
          <div className="relative z-10 w-full max-w-md bg-[#0B1121] border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
              <h3 className="text-xl font-bold text-white uppercase tracking-wider">
                {activeModal === 'followers' ? t('profile.followers') : t('profile.following')}
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-2 max-h-[60vh] overflow-y-auto">
              {networkData[activeModal]?.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  {t('profile.noFollowersFound', { type: activeModal === 'followers' ? t('profile.followers').toLowerCase() : t('profile.following').toLowerCase() })}
                </div>
              ) : (
                <div className="space-y-1">
                  {networkData[activeModal]?.map((u: any) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-all group"
                    >
                      <div
                        className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                        onClick={() => {
                          navigate(`/profile/${u.id}`);
                          setActiveModal(null);
                        }}
                      >
                        <img
                          src={u.avatarUrl || "https://picsum.photos/seed/user/200/200"}
                          alt={u.fullName}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                        <div className="min-w-0 pr-2">
                          <h4 className="text-white font-bold text-sm group-hover:text-primary transition-colors truncate">{u.fullName}</h4>
                          {u.headline && <p className="text-xs text-gray-500 truncate max-w-[150px]">{u.headline}</p>}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {user && u.id !== user.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModal(null);
                              navigate('/messages', { state: { userId: u.id } });
                            }}
                            className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-primary transition-colors"
                            title="Message"
                          >
                            <span className="material-symbols-outlined text-[18px]">chat</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            navigate(`/profile/${u.id}`);
                            setActiveModal(null);
                          }}
                          className="p-1 rounded-full text-gray-600 group-hover:text-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-xl">chevron_right</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProfilePage;
