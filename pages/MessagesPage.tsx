import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ChatService } from '../services/chat.service';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import ShareCourseModal from '../components/ShareCourseModal';
import { Conversation, Message, Course } from '../types';
import { useTranslation } from 'react-i18next';
import { AIService, AIMessage } from '../services/ai.service';

const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const location = useLocation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const { t } = useTranslation();

  const AI_CONVERSATION_ID = 'scuti-ai-conversation';
  const AI_EMAIL = 'ai@scuti.com';
  const AI_NAME = 'Scuti AI';
  // We don't need aiMessages local state anymore as the backend handles the history
  // but we can use a local state just to track if we need to fetch the greeting.
  const [isAiLoading, setIsAiLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Aggressive local deduplication: ensures we never show the same user twice in the inbox
  const getUniqueConversations = (convs: Conversation[], currentUserId: string | undefined): Conversation[] => {
    const seenUsers = new Set<string>();
    const unique: Conversation[] = [];

    // Sort by updatedAt descending first so we keep the newest duplicate
    const sorted = [...convs].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    for (const c of sorted) {
      if (conversationIsAI(c)) {
        // Only keep the first AI conversation we see
        if (!seenUsers.has('scuti-ai-placeholder')) {
          seenUsers.add('scuti-ai-placeholder');
          unique.push(c);
        }
        continue;
      }

      const otherUser = c.users?.find(u => u.id !== currentUserId);
      if (!otherUser) {
        unique.push(c);
        continue;
      }
      if (!seenUsers.has(otherUser.id)) {
        seenUsers.add(otherUser.id);
        unique.push(c);
      }
    }
    return unique;
  };

  useEffect(() => {
    loadConversations().then((loadedData) => {
      // Check if we came from another page with a userId to start a chat
      const state = location.state as { userId?: string } | null;
      if (state?.userId) {
        const targetUserId = state.userId;
        const existingConv = loadedData?.find(c => c.users?.some(u => u.id === targetUserId));

        if (existingConv) {
          setSelectedConversation(existingConv);
          setConversations(prev => {
            const items = [...prev];
            const idx = items.findIndex(c => c.id === existingConv.id);
            if (idx !== -1) items.splice(idx, 1);
            return getUniqueConversations([existingConv, ...items], user?.id);
          });
        } else {
          startOrResumeContact(targetUserId);
        }

        // Optional: clear the state so it doesn't re-trigger on reload
        window.history.replaceState({}, document.title)
      }
      // If no explicit selected conversation, try to auto-open Scuti AI convo
      if (!selectedConversation) {
        let aiConv = loadedData?.find(c => conversationIsAI(c));
        if (!aiConv) {
          aiConv = {
            id: AI_CONVERSATION_ID,
            users: [{ id: 'scuti-ai-placeholder', fullName: AI_NAME, avatarUrl: '', email: AI_EMAIL }],
            messages: [],
            updatedAt: new Date().toISOString()
          } as Conversation;
        }
        setSelectedConversation(aiConv);
      }
    });
  }, [location.state]);

  const loadConversations = async () => {
    try {
      const data = await ChatService.getConversations();
      const uniqueData = getUniqueConversations(data, user?.id);
      setConversations(uniqueData);
      return uniqueData;
    } catch (error) {
      console.error("Failed to load conversations", error);
      return [];
    }
  };

  const startOrResumeContact = async (userId: string) => {
    try {
      const conv = await ChatService.startConversation(userId);
      // Update conversations list: add if not exists, move to top if exists
      setConversations(prev => {
        // Find existing safely
        const existingIdx = prev.findIndex(c => c.id === conv.id || c.users?.some(u => u.id === userId));
        let items = [...prev];
        if (existingIdx !== -1) {
          items.splice(existingIdx, 1);
        }
        return getUniqueConversations([conv, ...items], user?.id);
      });
      setSelectedConversation(conv);
    } catch (error) {
      console.error("Failed to start conversation", error);
    }
  };

  useEffect(() => {
    if (selectedConversation) {
      // For placeholder AI conversation (no real backend conversation yet)
      if (selectedConversation.id === AI_CONVERSATION_ID && !conversationIsAI(selectedConversation)) {
        scrollToBottom();
        return;
      }

      // For real conversations (including AI), load messages
      loadMessages(selectedConversation.id).then(loadedMessages => {
        // Auto-fetch greeting if it's the AI conversation and it's completely empty
        if (conversationIsAI(selectedConversation) && loadedMessages && loadedMessages.length === 0) {
          fetchAiGreeting(selectedConversation.id);
        }
      });

      // Mark as read immediately
      ChatService.markAsRead(selectedConversation.id).then(() => {
        // Update local state to remove unread badges
        setConversations(prev => prev.map(conv => {
          if (conv.id === selectedConversation.id) {
            return {
              ...conv,
              messages: conv.messages.map(m => ({ ...m, isRead: true }))
            };
          }
          return conv;
        }));
      }).catch(console.error);

      if (socket) {
        socket.emit('join_conversation', selectedConversation.id);
      }
    }
  }, [selectedConversation, socket]);

  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (message: Message) => {
      // If it belongs to the current open chat
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages(prev => {
          // Prevent duplicates by checking ID
          if (prev.some(m => m.id === message.id)) return prev;
          return [...prev, message];
        });
        scrollToBottom();
        // optionally mark as read immediately if window is focused
        ChatService.markAsRead(selectedConversation.id).catch(console.error);
      } else {
        // Update inbox: move up and show unread if it's for another chat
        setConversations(prev => {
          const newConversations = [...prev];
          const idx = newConversations.findIndex(c => c.id === message.conversationId);
          if (idx !== -1) {
            const updatedConv = {
              ...newConversations[idx],
              messages: [message], // Update last message
              updatedAt: new Date().toISOString()
            };
            newConversations.splice(idx, 1);
            return getUniqueConversations([updatedConv, ...newConversations], user?.id);
          }
          // If completely new conversation we might need to fetch it
          loadConversations();
          return prev;
        });
      }
    });

    socket.on('typing', ({ userId, isTyping }: { userId: string, isTyping: boolean }) => {
      // Don't show typing indicator for ourselves
      if (userId === user?.id) return;

      setTypingUsers(prev => ({
        ...prev,
        [userId]: isTyping
      }));
    });

    return () => {
      socket.off('receive_message');
      socket.off('typing');
    };
  }, [socket, selectedConversation, user?.id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };


  const loadMessages = async (id: string) => {
    try {
      const data = await ChatService.getMessages(id);
      setMessages(data);
      scrollToBottom();
      return data;
    } catch (error) {
      console.error("Failed to load messages", error);
      return [];
    }
  };

  const fetchAiGreeting = async (conversationId: string) => {
    setIsAiLoading(true);
    try {
      const response = await AIService.getGreeting();
      // Only set it locally so the user sees it immediately. 
      // A better approach is if the backend initializes it, but we'll show it locally and send it as context on next chat.
      const aiGreetingMsg: Message = {
        id: 'temp-greeting-' + Date.now(),
        conversationId,
        senderId: 'scuti-ai-placeholder', // Doesn't match user.id so it shows on the left
        content: response.reply,
        imageUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isRead: true
      };
      setMessages(prev => [...prev, aiGreetingMsg]);
      scrollToBottom();
    } catch (error) {
      console.error("Failed to fetch initial AI greeting", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert(t('messages.imageSizeError'));
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendCourse = async (course: Course) => {
    setShowCourseModal(false);
    if (!selectedConversation) return;

    // Build the hash router URL to the course
    const courseUrl = `${window.location.origin}/#/course/${course.id}`;

    try {
      const msg = await ChatService.sendMessage(selectedConversation.id, `Check out my course: ${courseUrl}`);
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });

      setConversations(prev => {
        const newConversations = [...prev];
        const idx = newConversations.findIndex(c => c.id === selectedConversation.id);
        if (idx !== -1) {
          newConversations[idx].messages = [msg];
          newConversations[idx].updatedAt = new Date().toISOString();
          const [updated] = newConversations.splice(idx, 1);
          return getUniqueConversations([updated, ...newConversations], user?.id);
        }
        return prev;
      });

      scrollToBottom();
    } catch (error) {
      console.error("Failed to share course", error);
      alert(t('messages.shareCourseFailed'));
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedConversation) return;

    if (selectedConversation.id === AI_CONVERSATION_ID || conversationIsAI(selectedConversation)) {
      if (!newMessage.trim() || isAiLoading) return;

      const messageText = newMessage;
      setNewMessage('');
      setIsAiLoading(true);

      // Optimistically add user message to UI
      const optimisticMsg: Message = {
        id: 'temp-msg-' + Date.now(),
        conversationId: selectedConversation.id,
        senderId: user?.id || '',
        content: messageText,
        imageUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isRead: true
      };
      setMessages(prev => [...prev, optimisticMsg]);
      scrollToBottom();

      try {
        // Build history from displayed messages
        const allMessages: AIMessage[] = messages.concat(optimisticMsg).map(m => ({
          role: m.senderId === user?.id ? 'user' : 'assistant',
          content: m.content || ''
        }));

        const response = await AIService.chat(allMessages);

        // Optimistically add AI response to UI
        const optimisticAiMsg: Message = {
          id: 'temp-ai-msg-' + Date.now(),
          conversationId: selectedConversation.id,
          senderId: 'scuti-ai-placeholder',
          content: response.reply,
          imageUrl: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isRead: true
        };

        setMessages(prev => [...prev, optimisticAiMsg]);

        // After the chat is done, reload the conversation from backend so both messages get their real IDs from the DB.
        // Wait a slight moment because the backend might still be saving the conversational state if it's asynchronous.
        setTimeout(async () => {
          const updated = await loadConversations();
          const aiConv = updated?.find(c => conversationIsAI(c));
          if (aiConv) {
            // Update inbox view softly
            setConversations(prev => {
              const items = [...prev];
              const idx = items.findIndex(c => c.id === aiConv.id);
              if (idx !== -1) items[idx] = aiConv;
              return items;
            });
            // Background load real messages
            const realMessages = await ChatService.getMessages(aiConv.id);
            setMessages(realMessages);
          }
        }, 500);

      } catch (error) {
        console.error("AI Chat Error", error);
        alert(t('ai.errorMessage') || "Hubo un error de conexión con Scuti AI");
      } finally {
        setIsAiLoading(false);
        scrollToBottom();
      }
      return;
    }

    if (!newMessage.trim() && !selectedImage) return;

    const messageText = newMessage;
    const imageToSend = selectedImage;

    setNewMessage(''); // optimistic clear
    removeImage();
    handleTypingChange(false); // Stop typing indicator
    setIsUploading(true);

    try {
      let imageUrl = undefined;
      if (imageToSend) {
        const uploadRes = await ChatService.uploadImage(imageToSend);
        imageUrl = uploadRes.imageUrl;
      }

      const msg = await ChatService.sendMessage(selectedConversation.id, messageText, imageUrl);
      setMessages(prev => {
        // Prevent duplicate if socket already delivered it faster than HTTP (rare, but possible)
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });

      // Update local conversation list's last message
      setConversations(prev => {
        const newConversations = [...prev];
        const idx = newConversations.findIndex(c => c.id === selectedConversation.id);
        if (idx !== -1) {
          newConversations[idx].messages = [msg];
          newConversations[idx].updatedAt = new Date().toISOString();
          // move to top
          const [updated] = newConversations.splice(idx, 1);
          return getUniqueConversations([updated, ...newConversations], user?.id);
        }
        return prev;
      });

      scrollToBottom();
    } catch (error) {
      console.error("Failed to send message", error);
      alert(t('messages.sendMessageFailed'));
      setNewMessage(messageText); // restore on failure
      if (imageToSend) {
        setSelectedImage(imageToSend);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleTypingChange = (typing: boolean) => {
    setIsTyping(typing);
    if (socket && selectedConversation) {
      socket.emit('typing', { conversationId: selectedConversation.id, isTyping: typing });
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    if (!isTyping) {
      handleTypingChange(true);
    }

    // Clear timeout if exists
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      handleTypingChange(false);
    }, 2000);
  };

  const onInputBlur = () => {
    if (isTyping) {
      handleTypingChange(false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
  };

  const getOtherUser = (conv: Conversation) => {
    if (!conv.users || !user) return null;
    return conv.users.find(u => u.id !== user.id);
  };

  const conversationIsAI = (conv: Conversation | null | undefined) => {
    if (!conv || !conv.users) return false;
    return conv.users.some(u => u.email === AI_EMAIL || u.name === AI_NAME || u.fullName === AI_NAME);
  };

  // Helper to count unread messages in a conversation (where I am not the sender and it's unread)
  const getUnreadCount = (conv: Conversation) => {
    if (!conv.messages || !user) return 0;
    return conv.messages.filter(m => !m.isRead && m.senderId !== user.id).length;
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8 h-[calc(100vh-100px)] animate-fade-in-up">
      <div className="glass-panel h-full rounded-[2rem] overflow-hidden flex border border-white/10 shadow-2xl bg-[#0F0F16]/80 backdrop-blur-2xl">

        {/* Sidebar - Inbox */}
        <div className="w-[380px] border-r border-white/5 bg-white/5 flex flex-col shrink-0">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white font-display tracking-wide">{t('messages.title')}</h2>
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
              <span className="material-symbols-outlined">edit_square</span>
            </div>
          </div>

          <div className="p-4 border-b border-white/5">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">search</span>
              <input type="text" placeholder={t('messages.searchPlaceholder')} className="w-full bg-scuti-dark/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-all placeholder:text-gray-600" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
            {conversations.length === 0 ? (
              <div className="text-center text-gray-500 p-8 mt-10">
                <span className="material-symbols-outlined text-4xl mb-3 opacity-50 block">inbox</span>
                {t('messages.noConversations')}
              </div>
            ) : (() => {
              // Separate AI conversation from others
              let aiConv = conversations.find(c => conversationIsAI(c));
              if (!aiConv) {
                aiConv = {
                  id: AI_CONVERSATION_ID,
                  users: [{ id: 'scuti-ai-placeholder', fullName: AI_NAME, avatarUrl: '', email: AI_EMAIL }],
                  messages: [],
                  updatedAt: new Date().toISOString()
                } as Conversation;
              }
              const otherConvs = conversations.filter(c => c.id !== aiConv?.id && !conversationIsAI(c));

              return (
                <>
                  {/* Scuti AI - Fixed at top with special styling */}
                  {aiConv && (
                    <div
                      key={aiConv.id}
                      onClick={() => setSelectedConversation(aiConv)}
                      className={`p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all border group relative overflow-hidden ${selectedConversation?.id === aiConv.id ? 'bg-primary border-primary hover:bg-primary/90' : 'hover:bg-white/5 border-transparent bg-primary/5'}`}
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
                      <div className="relative shrink-0">
                        <div className="w-14 h-14 rounded-full bg-black/40 border border-primary/30 flex items-center justify-center shadow-inner group-hover:border-white transition-all">
                          <span className="material-symbols-outlined text-2xl text-primary animate-pulse">auto_awesome</span>
                        </div>
                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-primary rounded-full border-2 border-[#15151E] animate-pulse"></div>
                      </div>
                      <div className="min-w-0 flex-1 relative z-10">
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className={`font-bold truncate ${selectedConversation?.id === aiConv.id ? 'text-scuti-dark' : 'text-primary'}`}>
                            {t('ai.scutiAiName')}
                          </h4>
                        </div>
                        <div className="flex justify-between items-center gap-2">
                          <p className={`text-sm truncate ${selectedConversation?.id === aiConv.id ? 'text-scuti-dark/80 font-medium' : 'text-gray-400'}`}>
                            {aiConv.messages && aiConv.messages.length > 0 ? aiConv.messages[0]?.content : t('ai.scutiAiSubtitle')}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Other conversations */}
                  {otherConvs.map(conv => {
                    const otherUser = getOtherUser(conv);
                    const lastMessage = conv.messages && conv.messages.length > 0 ? conv.messages[0] : null;
                    const unreadCount = getUnreadCount(conv);
                    const isSelected = selectedConversation?.id === conv.id;

                    return (
                      <div
                        key={conv.id}
                        onClick={() => setSelectedConversation(conv)}
                        className={`p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all border group ${isSelected ? 'bg-primary border-primary hover:bg-primary/90' : 'hover:bg-white/5 border-transparent'}`}
                      >
                        <div className="relative shrink-0">
                          <img src={otherUser?.avatarUrl || "https://picsum.photos/seed/user/200/200"} className="w-14 h-14 rounded-full object-cover border-2 border-transparent group-hover:border-white/20 transition-all" alt="User" />
                          {/* Optional Online Badge */}
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#15151E]"></div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-baseline mb-1">
                            <h4 className={`font-bold truncate ${isSelected ? 'text-scuti-dark' : 'text-white'}`}>
                              {otherUser?.fullName || t('messages.unknownUser')}
                            </h4>
                            {lastMessage && (
                              <span className={`text-xs whitespace-nowrap ml-2 ${isSelected ? 'text-scuti-dark/70' : 'text-gray-500'}`}>
                                {new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                          <div className="flex justify-between items-center gap-2">
                            <p className={`text-sm truncate ${isSelected ? 'text-scuti-dark/80 font-medium' : (unreadCount > 0 ? 'text-white font-medium' : 'text-gray-400')}`}>
                              {lastMessage?.content || (lastMessage?.imageUrl ? t('messages.photo') : t('messages.noMessagesYet'))}
                            </p>
                            {/* Unread Badge */}
                            {unreadCount > 0 && !isSelected && (
                              <span className="bg-primary text-scuti-dark text-xs font-bold px-2 py-0.5 rounded-full shrink-0">
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </>
              );
            })()}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-gradient-to-b from-[#12121A] to-[#1A1A24] relative">
          {selectedConversation ? (
            <>
              {/* Header */}
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02] backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  {((selectedConversation.id === AI_CONVERSATION_ID) || conversationIsAI(selectedConversation)) ? (
                    <div className="w-12 h-12 rounded-full bg-black/40 border border-primary/50 flex items-center justify-center shadow-inner shrink-0">
                      <span className="material-symbols-outlined text-xl text-primary animate-pulse">auto_awesome</span>
                    </div>
                  ) : (
                    <img src={getOtherUser(selectedConversation)?.avatarUrl || "https://picsum.photos/seed/user/200/200"} className="w-12 h-12 rounded-full object-cover shrink-0" alt="User" />
                  )}

                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      {((selectedConversation.id === AI_CONVERSATION_ID) || conversationIsAI(selectedConversation)) ? t('ai.scutiAiName') : (getOtherUser(selectedConversation)?.fullName || 'User')}
                    </h3>
                    <p className={`text-sm font-medium flex items-center gap-1 ${((selectedConversation.id === AI_CONVERSATION_ID) || conversationIsAI(selectedConversation)) ? 'text-primary' : 'text-green-400'}`}>
                      {((selectedConversation.id === AI_CONVERSATION_ID) || conversationIsAI(selectedConversation)) ? t('ai.scutiAiSubtitle') : t('messages.online')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">
                {selectedConversation.id !== AI_CONVERSATION_ID && messages.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 pointer-events-none">
                    <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-4xl opacity-50">waving_hand</span>
                    </div>
                    <p className="text-lg text-white/70">{t('messages.sayHello', { name: getOtherUser(selectedConversation)?.fullName })}</p>
                    <p className="text-sm mt-1">{t('messages.startConversation')}</p>
                  </div>
                )}

                {selectedConversation.id === AI_CONVERSATION_ID ? (
                  <>
                    {messages.map((msg, index) => {
                      const isMine = msg.senderId === user?.id;
                      const showAvatar = index === messages.length - 1 || messages[index + 1]?.senderId !== msg.senderId;

                      return (
                        <div key={'ai-' + index} className={`flex gap-3 ${isMine ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
                          {!isMine && (
                            <div className="w-8 shrink-0 flex flex-col justify-end">
                              {showAvatar && (
                                <div className="w-8 h-8 rounded-full bg-black/40 border border-primary/30 flex items-center justify-center shadow-inner">
                                  <span className="material-symbols-outlined text-sm text-primary animate-pulse">auto_awesome</span>
                                </div>
                              )}
                            </div>
                          )}

                          <div className={`max-w-[85%] md:max-w-[70%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                            <div className={`p-4 text-[15px] leading-relaxed relative group shadow-sm ${isMine ? 'bg-primary text-scuti-dark font-medium rounded-2xl rounded-tr-sm shadow-primary/10' : 'bg-white/5 border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm'}`}>
                              <span className="break-words whitespace-pre-wrap">{msg.content}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {isAiLoading && (
                      <div className="flex gap-3 justify-start items-end animate-fade-in-up">
                        <div className="w-8 shrink-0">
                          <div className="w-8 h-8 rounded-full bg-black/40 border border-primary/30 flex items-center justify-center shadow-inner">
                            <span className="material-symbols-outlined text-sm text-primary animate-pulse">auto_awesome</span>
                          </div>
                        </div>
                        <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 h-[46px]">
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  messages.map((msg, index) => {
                    const isMine = msg.senderId === user?.id;
                    const showAvatar = index === messages.length - 1 || messages[index + 1]?.senderId !== msg.senderId;

                    return (
                      <div key={msg.id} className={`flex gap-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
                        {!isMine && (
                          <div className="w-8 shrink-0 flex flex-col justify-end">
                            {showAvatar && (
                              <img src={getOtherUser(selectedConversation)?.avatarUrl || "https://picsum.photos/200"} className="w-8 h-8 rounded-full object-cover" alt="User" />
                            )}
                          </div>
                        )}

                        <div className={`max-w-[70%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                          <div className={`p-4 text-[15px] leading-relaxed relative group ${isMine ? 'bg-primary text-scuti-dark font-medium rounded-2xl rounded-tr-sm' : 'bg-white/5 border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm'}`}>
                            {msg.imageUrl && (
                              <img src={msg.imageUrl} alt="Attachment" className="max-w-full rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity" />
                            )}
                            {/* Rich Text Parsing */}
                            {(() => {
                              if (!msg.content) return null;
                              const content = msg.content;

                              // 1. Detect Swap Request
                              const swapMatch = content.match(/\[SWAP_REQUEST\]:\s*(https?:\/\/[^\s]+)/i);
                              if (swapMatch) {
                                const url = swapMatch[1];
                                const prefix = content.replace(swapMatch[0], '').trim();
                                return (
                                  <div className="flex flex-col gap-2">
                                    {prefix && <span className="break-words whitespace-pre-wrap">{prefix}</span>}
                                    <div className="mt-1 border border-scuti-dark/20 bg-black/10 rounded-xl p-4 max-w-sm w-full block">
                                      <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
                                        <span className="font-bold text-sm tracking-wide">{t('messages.swapRequestTitle')}</span>
                                      </div>
                                      <p className="text-xs opacity-80 mb-4">{t('messages.swapRequestDesc')}</p>
                                      <a href={url} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full py-2 bg-scuti-dark text-white rounded-lg text-xs font-bold hover:bg-scuti-dark/80 transition-all">
                                        {t('messages.viewDetails')}
                                      </a>
                                    </div>
                                  </div>
                                );
                              }

                              // 2. Detect Course Link
                              const courseMatch = content.match(/(https?:\/\/[^\s]+#?\/course\/[a-zA-Z0-9-]+)/i);
                              if (courseMatch) {
                                const url = courseMatch[1];
                                const parts = content.split(url);
                                return (
                                  <div className="flex flex-col gap-2">
                                    {parts[0] && <span className="break-words whitespace-pre-wrap">{parts[0]}</span>}
                                    <a href={url} target="_blank" rel="noreferrer" className="mt-1 border border-white/10 bg-black/20 hover:bg-black/30 transition-all rounded-xl p-3 max-w-sm w-full relative overflow-hidden group/card block">
                                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-purple-500/20 to-transparent rounded-bl-full pointer-events-none"></div>
                                      <div className="flex items-center gap-3 mb-2 relative z-10">
                                        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                                          <span className="material-symbols-outlined text-purple-400 text-[18px]">school</span>
                                        </div>
                                        <span className="font-bold text-sm text-white">{t('messages.courseShared')}</span>
                                      </div>
                                      <p className="text-xs text-gray-400 truncate relative z-10">{url}</p>
                                    </a>
                                    {parts[1] && <span className="break-words whitespace-pre-wrap">{parts[1]}</span>}
                                  </div>
                                );
                              }

                              // 3. Fallback: Normal links
                              const urlRegex = /(https?:\/\/[^\s]+)/g;
                              const splitContent = content.split(urlRegex);
                              return (
                                <span className="break-words whitespace-pre-wrap">
                                  {splitContent.map((part, i) => {
                                    if (part.match(urlRegex)) {
                                      return <a key={i} href={part} target="_blank" rel="noreferrer" className="underline underline-offset-2 opacity-80 hover:opacity-100">{part}</a>;
                                    }
                                    return part;
                                  })}
                                </span>
                              );
                            })()}

                            {/* Message Actions (Hover) */}
                            <div className={`absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1 ${isMine ? '-left-14' : '-right-14'}`}>
                              <button className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20">
                                <span className="material-symbols-outlined text-[14px]">reply</span>
                              </button>
                              <button className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20">
                                <span className="material-symbols-outlined text-[14px]">more_horiz</span>
                              </button>
                            </div>
                          </div>
                          <span className={`text-[11px] text-gray-500 mt-1 flex items-center gap-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {isMine && (
                              <span className={`material-symbols-outlined text-[14px] ${msg.isRead ? 'text-primary' : 'text-gray-500'}`}>
                                done_all
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* AI Typing Indicator for Real DB Conversation */}
                {selectedConversation.id !== AI_CONVERSATION_ID && conversationIsAI(selectedConversation) && isAiLoading && (
                  <div className="flex gap-3 justify-start items-end animate-fade-in-up">
                    <div className="w-8 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-black/40 border border-primary/30 flex items-center justify-center shadow-inner">
                        <span className="material-symbols-outlined text-sm text-primary animate-pulse">auto_awesome</span>
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 h-[46px]">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    </div>
                  </div>
                )}

                {/* Normal Typing Indicator */}
                {selectedConversation.id !== AI_CONVERSATION_ID && !conversationIsAI(selectedConversation) && getOtherUser(selectedConversation)?.id && typingUsers[getOtherUser(selectedConversation)!.id] && (
                  <div className="flex gap-3 justify-start items-end animate-fade-in-up">
                    <div className="w-8 shrink-0">
                      <img src={getOtherUser(selectedConversation)?.avatarUrl || "https://picsum.photos/200"} className="w-8 h-8 rounded-full object-cover" alt="User" />
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5 h-[46px]">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} className="h-[1px]" />
              </div>

              {/* Input Area */}
              <div className="p-5 border-t border-white/5 bg-[#12121A]/80 backdrop-blur-md relative">

                {/* Image Preview Area */}
                {imagePreview && (
                  <div className="absolute bottom-full left-0 w-full p-4 bg-[#12121A]/95 border-t border-white/5 backdrop-blur-xl flex items-end gap-4 animate-fade-in-up z-20">
                    <div className="relative inline-block">
                      <img src={imagePreview} alt="Preview" className="h-24 w-auto rounded-lg border border-white/20 object-cover shadow-2xl" />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-3 -right-3 w-7 h-7 bg-red-500 rounded-full text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg border-2 border-[#12121A]"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex gap-3 items-end relative z-10">
                  <input
                    type="file"
                    accept="image/jpeg, image/png, image/webp"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageSelect}
                  />

                  <div className="flex gap-2">
                    <button type="button" onClick={() => setShowCourseModal(true)} className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 tooltip-trigger group/tooltip relative">
                      <span className="material-symbols-outlined text-[20px]">school</span>
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none">{t('messages.shareCourse')}</span>
                    </button>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 tooltip-trigger group/tooltip relative">
                      <span className="material-symbols-outlined text-[20px]">image</span>
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none">{t('messages.uploadImage')}</span>
                    </button>
                  </div>

                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={onInputChange}
                      onBlur={onInputBlur}
                      placeholder={isAiLoading ? t('ai.typing') : isUploading ? t('messages.uploadingImage') : t('messages.typeMessage')}
                      disabled={isUploading || isAiLoading}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors">
                      <span className="material-symbols-outlined">sentiment_satisfied</span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isUploading || isAiLoading || (!newMessage.trim() && !selectedImage)}
                    className="w-12 h-12 shrink-0 bg-primary text-scuti-dark font-bold rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed group shadow-[0_0_15px_rgba(202,240,60,0.3)] hover:shadow-[0_0_25px_rgba(202,240,60,0.5)]"
                  >
                    {(isUploading || isAiLoading) ? (
                      <div className="size-5 border-2 border-[#12121A] border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span className="material-symbols-outlined md-18 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">send</span>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 bg-white/[0.01]">
              <div className="w-32 h-32 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/5 shadow-inner">
                <span className="material-symbols-outlined text-6xl text-white/20">chat_bubble</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 font-display">{t('messages.yourMessages')}</h2>
              <p className="text-gray-400 max-w-sm text-center">{t('messages.selectConversation')}</p>
              <button className="mt-8 px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/15 transition-all border border-white/5 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">edit_square</span>
                {t('messages.newMessage')}
              </button>
            </div>
          )}
        </div>
      </div>

      {showCourseModal && (
        <ShareCourseModal
          onClose={() => setShowCourseModal(false)}
          onSelect={handleSendCourse}
        />
      )}
    </div>
  );
};

export default MessagesPage;
