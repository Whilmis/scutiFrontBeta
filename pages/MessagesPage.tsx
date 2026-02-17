import React, { useEffect, useState, useRef } from 'react';
import { ChatService } from '../services/chat.service';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { Conversation, Message } from '../types';

const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
      if (socket) {
        socket.emit('join_conversation', selectedConversation.id);
      }
    }
  }, [selectedConversation, socket]);

  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (message: Message) => {
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      }
      // Update conversation list preview/checking logic could go here
    });

    return () => {
      socket.off('receive_message');
    };
  }, [socket, selectedConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    const data = await ChatService.getConversations();
    setConversations(data);
  };

  const loadMessages = async (id: string) => {
    const data = await ChatService.getMessages(id);
    setMessages(data);
    scrollToBottom();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversation || !newMessage.trim()) return;

    try {
      const msg = await ChatService.sendMessage(selectedConversation.id, newMessage);
      setMessages(prev => [...prev, msg]);
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const getOtherUser = (conv: Conversation) => {
    if (conv.userOneId === user?.id) return conv.userTwo;
    return conv.userOne;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 h-[calc(100vh-100px)] animate-fade-in-up">
      <div className="glass-panel h-full rounded-[2rem] overflow-hidden flex border border-white/5">

        {/* Sidebar */}
        <div className="w-1/3 border-r border-white/5 bg-white/5 backdrop-blur-xl flex flex-col">
          <div className="p-6 border-b border-white/5">
            <h2 className="text-xl font-bold text-white font-display">Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
            {conversations.map(conv => {
              const otherUser = getOtherUser(conv);
              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all border ${selectedConversation?.id === conv.id ? 'bg-primary/20 border-primary/50' : 'hover:bg-white/5 border-transparent'}`}
                >
                  <img src={otherUser?.avatarUrl || "https://picsum.photos/seed/user/200/200"} className="w-12 h-12 rounded-full border-2 border-white/10" alt="User" />
                  <div className="min-w-0">
                    <h4 className="font-bold text-white truncate">{otherUser?.fullName || 'User'}</h4>
                    <p className="text-sm text-gray-400 truncate">Click to read</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div className="w-2/3 flex flex-col bg-[#1A1A24]/50">
          {selectedConversation ? (
            <>
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex items-center gap-4 bg-white/5">
                <img src={getOtherUser(selectedConversation)?.avatarUrl || "https://picsum.photos/seed/user/200/200"} className="w-10 h-10 rounded-full" alt="User" />
                <h3 className="text-lg font-bold text-white">{getOtherUser(selectedConversation)?.fullName}</h3>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed ${msg.senderId === user?.id ? 'bg-primary text-scuti-dark font-medium rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-white/5 bg-white/5">
                <form onSubmit={handleSendMessage} className="flex gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-scuti-dark/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-all"
                  />
                  <button type="submit" className="bg-primary text-scuti-dark font-bold px-6 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                    <span>Send</span>
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
              <span className="material-symbols-outlined text-6xl mb-4 opacity-50">chat</span>
              <p className="text-lg">Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
