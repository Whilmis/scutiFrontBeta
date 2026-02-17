
import React, { useEffect, useState } from 'react';
import { userService } from '../services/user.service';
import { useAuth, User } from '../context/AuthContext';

interface ProfilePageProps {
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onLogout }) => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(user);
  const [loading, setLoading] = useState(!user);

  // State for social features
  const [isFollowing, setIsFollowing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getProfile();
        setProfile(data);
        if (updateUser) {
          updateUser(data);
        }
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user?.id]);

  const displayProfile = profile || user;

  // Fetch Activity and Follow status when profile loads
  useEffect(() => {
    if (displayProfile) {
      if (displayProfile.id !== user?.id) {
        setIsFollowing(!!(displayProfile as any).isFollowing);
      }
      loadActivity();
    }
  }, [displayProfile, user]);

  const loadActivity = async () => {
    if (!displayProfile?.id) return;
    try {
      // Assuming ID exists (it should for a fetched profile)
      const acts = await userService.getActivity((displayProfile as any).id || user?.id);
      setActivities(acts);
    } catch (err) {
      console.error("Failed to load activity", err);
    }
  };

  const handleFollow = async () => {
    const targetId = (displayProfile as any).id;
    if (!targetId) return;
    try {
      if (isFollowing) {
        await userService.unfollowUser(targetId);
        setIsFollowing(false);
      } else {
        await userService.followUser(targetId);
        setIsFollowing(true);
      }
    } catch (error) {
      console.error("Failed to follow/unfollow", error);
    }
  };

  if (loading || !displayProfile) {
    return <div className="flex h-screen items-center justify-center text-white">Loading profile...</div>;
  }

  const rawSkills = (displayProfile as any).skills || (displayProfile as any).userSkills || [];
  console.log("Raw Skills Data:", rawSkills); // Debug: check what backend returns

  const teachingSkills = rawSkills.filter((s: any) => s.intention === 'TEACH' || s.intention === 'teach') || [];
  const learningSkills = rawSkills.filter((s: any) => s.intention === 'LEARN' || s.intention === 'learn') || [];
  const walletBalance = displayProfile.coinsBalance || displayProfile.balance || 0;

  return (
    <div className="max-w-[1600px] mx-auto px-6 lg:px-10 py-10 animate-fade-in-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* --- LEFT COLUMN (Sidebar Widgets) --- */}
        <div className="lg:col-span-4 space-y-6">

          {/* 1. User Profile Card */}
          <div className="glass-panel rounded-[2rem] p-8 text-center relative overflow-hidden group border border-white/5">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-blue-900/20 to-primary/10 opacity-50"></div>
            <div className="relative z-10 mt-4">
              <div className="inline-block p-1.5 rounded-full border-2 border-primary/30 group-hover:border-primary transition-all duration-500">
                <img
                  alt={displayProfile.fullName || 'User'}
                  className="w-32 h-32 rounded-full object-cover border-4 border-scuti-dark shadow-2xl"
                  src={displayProfile.avatar || "https://picsum.photos/seed/profile/400/400"}
                />
              </div>
              <h1 className="text-3xl font-black mt-6 text-white font-display tracking-tight">{displayProfile.name || displayProfile.fullName || 'User'}</h1>
              <p className="text-gray-400 text-sm font-medium">{(displayProfile as any).headline || 'No headline set'}</p>

              <div className="flex justify-center items-center gap-10 mt-8 mb-2">
                <div className="text-center">
                  <span className="block text-2xl font-black text-white">{(displayProfile as any).followingCount || 0}</span>
                  <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Following</span>
                </div>
                <div className="w-px h-10 bg-white/10"></div>
                <div className="text-center">
                  <span className="block text-2xl font-black text-white">{(displayProfile as any).followersCount || 0}</span>
                  <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Followers</span>
                </div>
              </div>

              {user?.id === (displayProfile as any).id || !user?.id ? (
                <button className="mt-8 w-full py-3.5 rounded-2xl border border-white/10 hover:bg-white/5 text-sm font-bold text-white hover:border-white/30 transition-all uppercase tracking-widest active:scale-95">
                  Edit Profile
                </button>
              ) : (
                <button
                  onClick={handleFollow}
                  className={`mt-8 w-full py-3.5 rounded-2xl border text-sm font-bold transition-all uppercase tracking-widest active:scale-95 ${isFollowing ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 hover:bg-white/5 text-white'}`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          </div>

          {/* 2. Wallet/Tokens Card */}
          <div className="glass-panel rounded-[2rem] p-8 relative overflow-hidden border border-white/5 bg-gradient-to-br from-primary/20 to-transparent">
            <div className="relative z-10">
              <h3 className="text-3xl font-black text-white font-display">{walletBalance}</h3>
              <p className="text-white/70 text-sm font-medium mb-6">Scuti Tokens</p>
              <div className="flex gap-3">
                <button className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all">Top Up</button>
                <button className="flex-1 py-2.5 border border-white/10 hover:bg-white/5 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all">History</button>
              </div>
            </div>
            {/* Decorative wave/svg */}
            <div className="absolute bottom-0 left-0 w-full h-24 opacity-30 pointer-events-none">
              <svg viewBox="0 0 1440 320" className="w-full h-full"><path fill="#0CE9CB" fillOpacity="1" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>
            </div>
          </div>

          {/* 3. Options / Logout */}
          <div className="glass-panel rounded-[2rem] overflow-hidden border border-white/5 divide-y divide-white/5">
            <button className="w-full p-4 flex items-center justify-between text-gray-300 hover:text-white hover:bg-white/5 transition-all group">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gray-500 group-hover:text-primary transition-colors">share</span>
                <span className="font-medium text-sm">Share Profile</span>
              </div>
              <span className="material-symbols-outlined text-gray-600 text-sm">chevron_right</span>
            </button>
            <button className="w-full p-4 flex items-center justify-between text-gray-300 hover:text-white hover:bg-white/5 transition-all group">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gray-500 group-hover:text-primary transition-colors">help</span>
                <span className="font-medium text-sm">Help & Support</span>
              </div>
              <span className="material-symbols-outlined text-gray-600 text-sm">chevron_right</span>
            </button>
            <button
              onClick={onLogout}
              className="w-full p-4 flex items-center justify-between text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-rose-500/70 group-hover:text-rose-500 transition-colors">logout</span>
                <span className="font-medium text-sm">Logout</span>
              </div>
              <span className="material-symbols-outlined text-rose-500/30 text-sm">chevron_right</span>
            </button>
          </div>

        </div>

        {/* --- RIGHT COLUMN (Main Content) --- */}
        <div className="lg:col-span-8 space-y-8">

          {/* 1. My Skills Section */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-primary text-2xl">stars</span>
              My Skills
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Teaching */}
              <div className="glass-panel p-6 rounded-[2rem]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-white">Teaching</h3>
                  <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-400">Mentor</span>
                </div>
                {teachingSkills.length > 0 ? (
                  <div className="space-y-3">
                    {teachingSkills.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]"></div>
                        <span className="text-gray-300 text-sm">{s.skill?.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No teaching skills yet.</p>
                )}
              </div>

              {/* Learning */}
              <div className="glass-panel p-6 rounded-[2rem]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-white">Learning</h3>
                  <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-bold uppercase tracking-wider text-yellow-500/80">Student</span>
                </div>
                {learningSkills.length > 0 ? (
                  <div className="space-y-3">
                    {learningSkills.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]"></div>
                        <span className="text-gray-300 text-sm">{s.skill?.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No learning skills yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* 2. Recent Badges (Placeholder/Mock for now as backend data might be limited, but matches design) */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-yellow-500 text-2xl">emoji_events</span>
              Recent Badges
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="glass-panel p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-3 hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-2xl text-white">star</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Early Adopter</h4>
                  <p className="text-[10px] text-gray-500">Joined 2023</p>
                </div>
              </div>
              <div className="glass-panel p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-3 hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-2xl text-white">swap_calls</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Active Trader</h4>
                  <p className="text-[10px] text-gray-500">10 Swaps</p>
                </div>
              </div>
              <div className="glass-panel p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-3 hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-2xl text-white">school</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Top Mentor</h4>
                  <p className="text-[10px] text-gray-500">5 Star Rating</p>
                </div>
              </div>
              <div className="glass-panel p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-3 hover:bg-white/10 transition-colors cursor-pointer group border-2 border-dashed border-white/5">
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl text-gray-600">add</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-500 text-sm">See All</h4>
                  <p className="text-[10px] text-gray-600">12 total</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Recent Activity (Backend Integrated) */}
          <div className="pb-10">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white font-display">
              <span className="material-symbols-outlined text-purple-400 text-2xl">history</span>
              Recent Activity
            </h2>
            <div className="glass-panel rounded-[2rem] overflow-hidden p-1">
              {activities.length === 0 ? (
                <div className="p-8 text-center text-gray-500 text-sm">
                  No recent activity found. Start learning or teaching!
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
                          {act.type === 'ENROLLED_COURSE' && "Enrolled in a new course"}
                          {act.type === 'PUBLISHED_COURSE' && "Published a new course"}
                          {act.type === 'FOLLOWED_USER' && "Started following a creator"}
                          {act.type === 'CREATED_POST' && "Posted an update"}
                        </h4>
                        <p className="text-gray-400 text-sm mb-2">
                          {act.type === 'ENROLLED_COURSE' && `Started learning "${(act.metadata as any).courseTitle}"`}
                          {act.type === 'PUBLISHED_COURSE' && `Launched "${(act.metadata as any).courseTitle}"`}
                          {act.type === 'FOLLOWED_USER' && `Connected with ${(act.metadata as any).targetName}`}
                          {act.type === 'CREATED_POST' && "Shared a new update with the community"}
                        </p>
                        <p className="text-[10px] text-gray-600 font-medium uppercase tracking-widest">{new Date(act.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="p-4 border-t border-white/5 text-center">
                <button className="text-primary text-xs font-bold uppercase tracking-widest hover:text-white transition-colors">View All Activity</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
