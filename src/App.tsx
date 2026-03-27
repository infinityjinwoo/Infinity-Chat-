import React, { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { 
  Send, 
  User, 
  MessageSquare, 
  Shield, 
  LogOut, 
  Hash, 
  Users, 
  AlertTriangle,
  Info,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Menu,
  X,
  Home,
  Rss,
  Newspaper,
  Dices,
  Medal,
  Diamond,
  Bell,
  Mail,
  UserPlus,
  Flag,
  Plus,
  Smile,
  Mic,
  Play,
  MoreVertical,
  MoreHorizontal,
  Crown,
  Camera,
  Upload,
  Calendar,
  Venus,
  Mars,
  Transgender,
  Settings,
  Layers,
  Wallet,
  Smartphone,
  Edit2,
  CheckCircle,
  Heart,
  MessageCircle,
  Phone,
  Check,
  MessagesSquare,
  UserMinus,
  Gift,
  Ban,
  MicOff,
  ArrowUpCircle,
  Zap,
  Star,
  LogIn,
  Ghost,
  Eye,
  EyeOff,
  Rocket,
  Search,
  Paperclip,
  Coins,
  HelpCircle,
  ThumbsUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";

// Types
interface Message {
  id?: number;
  room: string;
  username: string;
  avatar: string;
  rank: string;
  gender?: string;
  text: string;
  timestamp: string;
}

interface UserInfo {
  username: string;
  rank: string;
  age?: number;
  gender?: string;
  avatar?: string;
  crystals?: number;
  rubies?: number;
  tokens?: number;
  bio?: string;
  mood?: string;
  relationship?: string;
  cover_image?: string;
  stars?: number;
  likes?: number;
  is_owner?: boolean;
  country?: string;
}

const RANK_ICONS: Record<string, string> = {
  'Captain': '🚨',
  'Strategist': '♟️',
  'Rulers': '📜',
  'Moderator': '🛡️',
  'Trusted': '🤝',
  'bot': '🤖',
  'X Rank': '🔥',
  'S Rank': '💧',
  'A Rank': '❄',
  'B Rank': '⚡',
  'C Rank': '♨️',
  'D Rank': '🌪',
  'E Rank': ''
};

const getRankIcon = (rank: string) => RANK_ICONS[rank] || '';

const ROOMS = [
  { id: "infinity", name: "Infinity Room", description: "Welcome to TKC! 🌀💬 We're glad you're here 🫂. This is a chill place to talk, vibe, and make new friends and also learn new fun things 😎🤝", image: "https://picsum.photos/seed/infinity/100/100" },
  { id: "quiz", name: "Quiz Room", description: "Test your brain, challenge friends, and learn something new every day. Win bragging rights! 🤓", image: "https://picsum.photos/seed/quiz/100/100" },
  { id: "staff", name: "Staff room", description: "And of course, Staff need their private meetings too 😉", image: "https://picsum.photos/seed/staff/100/100" },
  { id: "music", name: "Music room", description: "🎶chill space to share, discover, and vibe to good music ..open to all genres and good energy.-🎶 ft(Rai)", image: "https://picsum.photos/seed/music/100/100" },
  { id: "commands", name: "Commands check", description: "No description has been written for this room", image: "https://picsum.photos/seed/commands/100/100" },
  { id: "art", name: "Art room", description: "Till art do us part🫶 ft(Rain and Mal)", image: "https://picsum.photos/seed/art/100/100" },
  { id: "complaint", name: "Complaint Room", description: "You can complain in this room. Staff members are requested to check this room time to time . 👍", image: "https://picsum.photos/seed/complaint/100/100" },
];

const AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Milo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Lily",
];

function RealmEffect() {
  const [pianoAudio] = useState(new Audio("https://www.soundjay.com/misc/sounds/bell-ringing-01.mp3"));
  const [boneAudio] = useState(new Audio("https://www.soundjay.com/horror/horror-ghost-1.mp3"));
  const [laughAudio] = useState(new Audio("https://www.soundjay.com/human/laughter-1.mp3"));
  const [screamAudio] = useState(new Audio("https://www.soundjay.com/human/man-screaming-01.mp3"));
  
  useEffect(() => {
    // Boost volume and play intense sounds
    pianoAudio.volume = 1.0;
    pianoAudio.loop = true;
    boneAudio.volume = 1.0;
    boneAudio.loop = true;
    laughAudio.volume = 1.0;
    laughAudio.loop = true;
    screamAudio.volume = 1.0;
    screamAudio.loop = true;

    const playSounds = async () => {
      try {
        await pianoAudio.play();
        await boneAudio.play();
        await laughAudio.play();
        await screamAudio.play();
      } catch (e) {
        console.log("Audio play failed:", e);
      }
    };
    
    playSounds();

    return () => {
      pianoAudio.pause();
      pianoAudio.currentTime = 0;
      boneAudio.pause();
      boneAudio.currentTime = 0;
      laughAudio.pause();
      laughAudio.currentTime = 0;
      screamAudio.pause();
      screamAudio.currentTime = 0;
    };
  }, [pianoAudio, boneAudio, laughAudio, screamAudio]);

  const yells = ["AAAAHHH!", "HELP ME!", "NOOOO!", "SAVE US!", "THE VOID!", "IT BURNS!", "STAY AWAY!"];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] bg-[#0a0c0a] overflow-hidden flex flex-col items-center justify-center pointer-events-none"
    >
      {/* Abandoned Room Vibe - Darker and more atmospheric */}
      <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/abandoned-mansion/1920/1080')] bg-cover bg-center opacity-30 grayscale sepia brightness-50" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />
      
      {/* Vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_200px_rgba(0,0,0,1)]" />

      {/* Film Grain / Noise Effect */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Overgrown Grass/Moss Effect */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-green-950/30 blur-3xl" />

      {/* The Piano Skeleton - The Maestro */}
      <div className="relative z-20 flex flex-col items-center scale-125">
        <motion.div
          animate={{ 
            y: [0, -15, 0],
            rotate: [-3, 3, -3],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut" }}
          className="text-9xl relative drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          🎹
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 text-9xl filter drop-shadow-[0_0_15px_rgba(255,0,0,0.5)]">💀</div>
          
          {/* Floating Notes */}
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                y: [-20, -100],
                x: [0, (i % 2 === 0 ? 50 : -50)],
                opacity: [0, 1, 0],
                rotate: [0, 45]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                delay: i * 0.3,
                ease: "easeOut"
              }}
              className="absolute top-0 left-1/2 text-2xl text-white/60"
            >
              🎶
            </motion.div>
          ))}
        </motion.div>
        <motion.div 
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="mt-8 text-red-600 font-black text-sm tracking-[0.8em] uppercase italic"
        >
          Maestro of Eternal Agony
        </motion.div>
      </div>

      {/* Dancing Skeletons - More of them and more chaotic */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: 0,
              scale: 0.6 + Math.random() * 0.6
            }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0.6, 1.3, 1.3, 0.6],
              y: [null, Math.random() * window.innerHeight],
              x: [null, Math.random() * window.innerWidth],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 3 + Math.random() * 5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute flex flex-col items-center"
          >
            <motion.div
              animate={{ 
                y: [0, -30, 0],
                rotate: [-20, 20, -20],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="text-8xl drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]"
            >
              {['💀', '🧟', '😱'][i % 3]}
            </motion.div>
            <div className="text-5xl mt-[-25px] opacity-80">🦴</div>
            
            {/* Screaming Text for each skeleton */}
            <motion.div
              animate={{ 
                opacity: [0, 1, 0],
                y: [-20, -60],
                scale: [0.5, 1.5, 0.5]
              }}
              transition={{ duration: 1, repeat: Infinity, delay: Math.random() }}
              className="text-red-500 font-bold text-xs uppercase whitespace-nowrap"
            >
              {yells[Math.floor(Math.random() * yells.length)]}
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Floating Debris / Dust / Souls */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(60)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: 0
            }}
            animate={{ 
              y: [null, Math.random() * window.innerHeight],
              x: [null, Math.random() * window.innerWidth],
              opacity: [0, 0.4, 0],
              scale: [0.5, 1.5, 0.5]
            }}
            transition={{ 
              duration: 4 + Math.random() * 8,
              repeat: Infinity
            }}
            className="absolute"
          >
            {i % 10 === 0 ? (
              <span className="text-2xl opacity-20">👻</span>
            ) : (
              <div className="w-1.5 h-1.5 bg-white/30 rounded-full blur-[2px]" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Screen Shake & Distortion */}
      <motion.div 
        animate={{ 
          x: [-2, 2, -2, 2, 0],
          y: [2, -2, 2, -2, 0],
          backdropFilter: ["blur(0px) brightness(100%)", "blur(3px) brightness(70%)", "blur(0px) brightness(110%)", "blur(1px) brightness(100%)"],
        }}
        transition={{ duration: 0.1, repeat: Infinity }}
        className="absolute inset-0 z-30"
      />

      {/* Final Flash */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0, 1, 0] }}
        transition={{ times: [0, 0.9, 0.95, 0.98, 1], duration: 25 }}
        className="absolute inset-0 bg-white z-50"
      />
    </motion.div>
  );
}

export default function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [username, setUsername] = useState<string>("");
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  const [age, setAge] = useState<number>(18);
  const [gender, setGender] = useState<string>("other");
  const [loginStep, setLoginStep] = useState(0);
  const [userRank, setUserRank] = useState<string>("E Rank");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'guest'>('login');
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState({ day: "", month: "", year: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(ROOMS[0].id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [showRules, setShowRules] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showRoomList, setShowRoomList] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [userMenuView, setUserMenuView] = useState<'main' | 'roomOptions'>('main');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [warningReason, setWarningReason] = useState("");
  const [warningAdmin, setWarningAdmin] = useState("");
  const [isMemoryMatchOpen, setIsMemoryMatchOpen] = useState(false);
  const [memoryMatchGame, setMemoryMatchGame] = useState<any>(null);
  const [isMinesweeperOpen, setIsMinesweeperOpen] = useState(false);
  const [minesweeperGame, setMinesweeperGame] = useState<any>(null);
  const [isRematchOffered, setIsRematchOffered] = useState(false);
  const [rematchData, setRematchData] = useState<{ from: string, gameType: string } | null>(null);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [privateMessages, setPrivateMessages] = useState<any[]>([]);
  const [selectedPrivateUser, setSelectedPrivateUser] = useState<string | null>(null);
  const [privateMessageInput, setPrivateMessageInput] = useState("");
  const [isStaffActionOpen, setIsStaffActionOpen] = useState(false);
  const [staffActionTarget, setStaffActionTarget] = useState<string | null>(null);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [actionMenuUser, setActionMenuUser] = useState<UserInfo | null>(null);
  const [actionMenuTab, setActionMenuTab] = useState("Global");
  const [rooms, setRooms] = useState(ROOMS);
  const [userCurrency, setUserCurrency] = useState({ crystals: 0, rubies: 0, tokens: 0 });
  const [onlineUsers, setOnlineUsers] = useState<UserInfo[]>([]);
  const [offlineUsers, setOfflineUsers] = useState<UserInfo[]>([]);
  const [showOnlineUsers, setShowOnlineUsers] = useState(false);
  const [showFriendsWall, setShowFriendsWall] = useState(false);
  const [showNews, setShowNews] = useState(false);
  const [showGames, setShowGames] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [news, setNews] = useState<any[]>([]);
  const [wallPosts, setWallPosts] = useState<any[]>([]);
  const [hasReports, setHasReports] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [viewingProfile, setViewingProfile] = useState<UserInfo | null>(null);
  const [quickProfileUser, setQuickProfileUser] = useState<UserInfo | null>(null);
  const [profileTab, setProfileTab] = useState<'Info' | 'Gifts' | 'More'>('Info');
  const [globalShouts, setGlobalShouts] = useState<any[]>([]);
  const [isShoutModalOpen, setIsShoutModalOpen] = useState(false);
  const [isRealmActive, setIsRealmActive] = useState(false);
  const [shoutInput, setShoutInput] = useState("");
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [isFriendRequestOpen, setIsFriendRequestOpen] = useState(false);
  const [hasNewPost, setHasNewPost] = useState(false);
  const [hasNewNews, setHasNewNews] = useState(false);
  const [isKicked, setIsKicked] = useState(false);
  const [kickInfo, setKickInfo] = useState<{ reason: string, timeLeft: number } | null>(null);
  const [isBuyRankOpen, setIsBuyRankOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [reportView, setReportView] = useState<'list' | 'detail'>('list');
  const [rankToConfirm, setRankToConfirm] = useState<{ rank: string, price: number } | null>(null);
  const [isTicTacToeOpen, setIsTicTacToeOpen] = useState(false);
  const [ticTacToeGame, setTicTacToeGame] = useState<any>(null);
  const [isRPSOpen, setIsRPSOpen] = useState(false);
  const [rpsGame, setRPSGame] = useState<any>(null);
  const [isConnect4Open, setIsConnect4Open] = useState(false);
  const [connect4Game, setConnect4Game] = useState<any>(null);
  const [expiredGames, setExpiredGames] = useState<Set<number>>(new Set());
  const [isShareWalletOpen, setIsShareWalletOpen] = useState(false);
  const [shareWalletStep, setShareWalletStep] = useState(1);
  const [shareWalletCurrency, setShareWalletCurrency] = useState<'crystals' | 'rubies' | 'tokens'>('crystals');
  const [shareWalletAmount, setShareWalletAmount] = useState(300);
  const [staffModalType, setStaffModalType] = useState<'warn' | 'kick' | 'mute' | 'ban' | null>(null);
  const [staffModalReason, setStaffModalReason] = useState("");
  const [staffModalDuration, setStaffModalDuration] = useState(5);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const [isAddPostOpen, setIsAddPostOpen] = useState(false);
  const [isAddNewsOpen, setIsAddNewsOpen] = useState(false);
  const [postInput, setPostInput] = useState("");
  const [newsInput, setNewsInput] = useState("");
  const [postMedia, setPostMedia] = useState<string | null>(null);
  const [newsMedia, setNewsMedia] = useState<string | null>(null);
  const postMediaInputRef = useRef<HTMLInputElement>(null);
  const newsMediaInputRef = useRef<HTMLInputElement>(null);

  const handleAddPost = () => {
    if (!postInput.trim() && !postMedia) return;
    const newPost = {
      username: username,
      avatar: avatar,
      timestamp: new Date().toLocaleString(),
      text: postInput,
      media: postMedia,
      likes: 0,
      comments: []
    };
    setWallPosts([newPost, ...wallPosts]);
    setPostInput("");
    setPostMedia(null);
    setIsAddPostOpen(false);
    setHasNewPost(true);
  };

  const handleAddNews = () => {
    if (!newsInput.trim() && !newsMedia) return;
    const newNews = {
      username: username,
      avatar: avatar,
      timestamp: new Date().toLocaleString(),
      text: newsInput,
      media: newsMedia,
      likes: 0,
      comments: []
    };
    setNews([newNews, ...news]);
    setNewsInput("");
    setNewsMedia(null);
    setIsAddNewsOpen(false);
    setHasNewNews(true);
  };

  const handlePostMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostMedia(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNewsMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewsMedia(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Initialize Socket
  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on("user_info", (info: UserInfo) => {
      setUserRank(info.rank);
      setUserCurrency({ crystals: info.crystals || 0, rubies: info.rubies || 0, tokens: info.tokens || 0 });
      setAvatar(info.avatar || AVATARS[0]);
      setAge(info.age || 18);
      setGender(info.gender || "other");
      setViewingProfile(info); // Update the profile view if it's open
    });

    newSocket.on("currency_update", (data: { crystals: number, rubies: number, tokens: number }) => {
      setUserCurrency(data);
      setViewingProfile(prev => prev && prev.username === username ? { ...prev, ...data } : prev);
    });

    newSocket.on("rooms_list", (roomList: any[]) => {
      setRooms(roomList);
    });

    newSocket.on("error_message", (msg: string) => {
      alert(msg);
    });

    newSocket.on("user_banned", (bannedUsername: string) => {
      if (username === bannedUsername) {
        alert("You have been banned.");
        localStorage.removeItem("chat_user");
        window.location.reload();
      }
    });

    newSocket.on("user_kicked", (kickedUsername: string) => {
      if (username === kickedUsername) {
        alert("You have been kicked.");
        localStorage.removeItem("chat_user");
        window.location.reload();
      }
    });

    newSocket.on("username_changed", (data: { oldUsername: string, newUsername: string }) => {
      if (username === data.oldUsername) {
        setUsername(data.newUsername);
        localStorage.setItem("chat_user", JSON.stringify({ username: data.newUsername, age, gender, avatar }));
        alert(`Your username has been changed to ${data.newUsername}`);
      }
    });

    newSocket.on("load_messages", (loadedMessages: Message[]) => {
      setMessages(loadedMessages);
    });

    newSocket.on("receive_message", (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on("online_users", (users: UserInfo[]) => {
      setOnlineUsers(prevOnline => {
        if (prevOnline.length > 0) {
          const justOffline = prevOnline.filter(prev => 
            !users.find(curr => curr.username === prev.username) && 
            prev.username !== "Bot"
          );
          
          if (justOffline.length > 0) {
            setOfflineUsers(prevOffline => {
              const filteredPrev = prevOffline.filter(p => !justOffline.find(j => j.username === p.username));
              return [...justOffline, ...filteredPrev].slice(0, 15);
            });
          }
        }
        return users;
      });
    });

    newSocket.on("rank_changed", (data: { username: string, rank: string }) => {
      setMessages(prev => prev.map(m => m.username === data.username ? { ...m, rank: data.rank } : m));
    });

    newSocket.on("reports_status", (status: boolean) => {
      setHasReports(status);
    });

    newSocket.on("global_notification", (data: { sender: string, message: string, timestamp: string }) => {
      alert(`Staff Notification from ${data.sender}: ${data.message}`);
    });

    newSocket.on("receive_private_message", (data: { sender: string, text: string, timestamp: string }) => {
      setPrivateMessages(prev => [...prev, data]);
      // If inbox is closed, maybe show a small notification?
      if (!isInboxOpen) {
        // Simple alert for now
        console.log("New private message from", data.sender);
      }
    });

    newSocket.on("message_deleted", (messageId: number) => {
      setMessages(prev => prev.filter(m => m.id !== messageId));
    });

    newSocket.on("global_shout", (shout: any) => {
      setGlobalShouts(prev => [shout, ...prev].slice(0, 3));
    });

    newSocket.on("new_friend_request", (data: { sender: string }) => {
      setFriendRequests(prev => [...prev, data]);
    });

    newSocket.on("friend_request_accepted", (data: { receiver: string }) => {
      alert(`${data.receiver} accepted your friend request!`);
      newSocket.emit("get_friends", username, (res: any[]) => setFriends(res));
    });

    newSocket.on("kicked_status", (data: { reason: string, timeLeft: number }) => {
      setKickInfo(data);
      setIsKicked(true);
      setIsLoggedIn(false);
    });

    newSocket.on("user_warned", (data: { reason: string, adminUsername: string }) => {
      setWarningReason(data.reason);
      setWarningAdmin(data.adminUsername);
      setIsWarningOpen(true);
    });

    newSocket.on("room_cleared", (data: { username: string }) => {
      setMessages([]);
      const systemMsg: Message = {
        room: currentRoom,
        username: "System",
        avatar: "⚙️",
        rank: "bot",
        text: `Room cleared by ${data.username}`,
        timestamp: new Date().toISOString(),
      };
      setMessages([systemMsg]);
    });

    newSocket.on("play_again_offered", (data: { from: string, gameType: string }) => {
      setRematchData(data);
      setIsRematchOffered(true);
    });

    newSocket.on("trigger_realm", () => {
      setIsRealmActive(true);
      setTimeout(() => {
        setIsRealmActive(false);
      }, 25000);
    });

    newSocket.on("tictactoe_resigned", (game: any) => {
      setTicTacToeGame(game);
    });

    newSocket.on("rps_resigned", (game: any) => {
      setRPSGame(game);
    });

    newSocket.on("connect4_resigned", (game: any) => {
      setConnect4Game(game);
    });

    newSocket.on("bot_profile_updated", (bot: any) => {
      setOnlineUsers(prev => prev.map(u => u.username === bot.username ? { ...u, ...bot } : u));
    });

    newSocket.on("username_changed", (data: { oldUsername: string, newUsername: string }) => {
      const { oldUsername, newUsername } = data;
      if (username === oldUsername) {
        setUsername(newUsername);
        localStorage.setItem("chat_username", newUsername);
      }
      setOnlineUsers(prev => prev.map(u => u.username === oldUsername ? { ...u, username: newUsername } : u));
      setMessages(prev => prev.map(m => m.username === oldUsername ? { ...m, username: newUsername } : m));
    });

    newSocket.on("user_muted", (data: { reason: string, muteUntil: string }) => {
      alert(`🔇 You have been muted until ${new Date(data.muteUntil).toLocaleString()}. Reason: ${data.reason}`);
    });

    newSocket.on("tictactoe_started", (game: any) => {
      setTicTacToeGame(game);
      setIsTicTacToeOpen(true);
    });

    newSocket.on("tictactoe_joined", (game: any) => {
      setTicTacToeGame(game);
      setIsTicTacToeOpen(true);
    });

    newSocket.on("tictactoe_move", (game: any) => {
      setTicTacToeGame(game);
    });

    newSocket.on("tictactoe_ended", (game: any) => {
      setTicTacToeGame(game);
      setTimeout(() => {
        setIsTicTacToeOpen(false);
        setTicTacToeGame(null);
      }, 3000);
    });

    newSocket.on("tictactoe_expired", (data: { gameId: string, messageId: number }) => {
      setExpiredGames(prev => new Set(prev).add(data.messageId));
      setTicTacToeGame(prev => {
        if (prev && prev.id === data.gameId) {
          return { ...prev, status: 'expired' };
        }
        return prev;
      });
    });

    newSocket.on("tictactoe_no_opponents", (data: { message: string }) => {
      alert(data.message);
      setIsTicTacToeOpen(false);
      setTicTacToeGame(null);
    });

    // RPS Listeners
    newSocket.on("rps_started", (game: any) => {
      setRPSGame(game);
      setIsRPSOpen(true);
    });
    newSocket.on("rps_joined", (game: any) => {
      setRPSGame(game);
      setIsRPSOpen(true);
    });
    newSocket.on("rps_move_made", (data: { gameId: string, username: string }) => {
      setRPSGame(prev => {
        if (prev && prev.id === data.gameId) {
          return { ...prev, moves: { ...prev.moves, [data.username]: 'hidden' } };
        }
        return prev;
      });
    });
    newSocket.on("rps_ended", (game: any) => {
      setRPSGame(game);
      setTimeout(() => {
        setIsRPSOpen(false);
        setRPSGame(null);
      }, 4000);
    });
    newSocket.on("rps_expired", (data: { gameId: string, messageId: number }) => {
      setExpiredGames(prev => new Set(prev).add(data.messageId));
      setRPSGame(prev => (prev && prev.id === data.gameId) ? { ...prev, status: 'expired' } : prev);
    });
    newSocket.on("rps_no_opponents", (data: { message: string }) => {
      alert(data.message);
      setIsRPSOpen(false);
      setRPSGame(null);
    });

    // Connect4 Listeners
    newSocket.on("connect4_started", (game: any) => {
      setConnect4Game(game);
      setIsConnect4Open(true);
    });
    newSocket.on("connect4_joined", (game: any) => {
      setConnect4Game(game);
      setIsConnect4Open(true);
    });
    newSocket.on("connect4_move", (game: any) => {
      setConnect4Game(game);
    });
    newSocket.on("connect4_ended", (game: any) => {
      setConnect4Game(game);
      setTimeout(() => {
        setIsConnect4Open(false);
        setConnect4Game(null);
      }, 4000);
    });
    newSocket.on("connect4_expired", (data: { gameId: string, messageId: number }) => {
      setExpiredGames(prev => new Set(prev).add(data.messageId));
      setConnect4Game(prev => (prev && prev.id === data.gameId) ? { ...prev, status: 'expired' } : prev);
    });
    newSocket.on("connect4_no_opponents", (data: { message: string }) => {
      alert(data.message);
      setIsConnect4Open(false);
      setConnect4Game(null);
    });

    newSocket.on("currency_update", (data: { crystals: number, rubies: number, tokens: number }) => {
      setUserCurrency(data);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Persistent Login
  useEffect(() => {
    const savedUser = localStorage.getItem("chat_user");
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUsername(parsed.username);
      setIsLoggedIn(true);
    }
  }, []);

  // Handle room joining when logged in or room changes
  useEffect(() => {
    if (isLoggedIn && socket && username) {
      socket.emit("join_room", { 
        room: currentRoom, 
        username,
        age,
        gender,
        avatar
      });
      localStorage.setItem("chat_user", JSON.stringify({ username }));
      
      const handleBotRequest = async (data: { room: string, originalText: string, senderUsername: string }) => {
        // Only the sender handles the bot response to avoid duplicates
        if (data.senderUsername === username) {
          try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
            const model = ai.models.generateContent({
              model: "gemini-3-flash-preview", // Use a stable model
              contents: `You are Jin, a funny, interactive chatbot in a group chat. Your icon is 🎭.
              The user said: "${data.originalText}". 
              Respond in a funny, witty, and helpful way. Keep it concise.`,
            });
            
            const result = await model;
            const botResponse = result.text;
            socket.emit("send_bot_message", { room: data.room, text: botResponse });
          } catch (err) {
            console.error("Bot response error:", err);
          }
        }
      };

      socket.on("request_bot_response", handleBotRequest);
      return () => {
        socket.off("request_bot_response", handleBotRequest);
      };
    }
  }, [isLoggedIn, currentRoom, socket, username]);

  // Update user rank when username changes (after login)
  useEffect(() => {
    if (isLoggedIn && socket && username) {
      socket.on("rank_changed", (data: { username: string, rank: string }) => {
        if (data.username === username) {
          setUserRank(data.rank);
        }
      });
      socket.on("receive_reports", (data: any[]) => {
        setReports(data);
      });
      return () => {
        socket.off("rank_changed");
        socket.off("receive_reports");
      };
    }
  }, [isLoggedIn, socket, username]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (socket && isSidebarOpen) {
      socket.emit("get_top_users", (users: any[]) => {
        setTopUsers(users);
      });
    }
  }, [socket, isSidebarOpen]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    if (socket) {
      socket.emit("login", { identifier: username, password }, (res: any) => {
        if (res.success) {
          const { user } = res;
          setUsername(user.username);
          setUserRank(user.rank);
          setAge(user.age);
          setGender(user.gender);
          setAvatar(user.avatar || AVATARS[0]);
          setIsLoggedIn(true);
          setLoginError(null);
          
          // Join default room
          socket.emit("join_room", { 
            room: currentRoom, 
            username: user.username, 
            age: user.age, 
            gender: user.gender, 
            avatar: user.avatar || AVATARS[0] 
          });
        } else {
          setLoginError(res.message);
        }
      });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !email || !birthDate.day || !birthDate.month || !birthDate.year) {
      setLoginError("All fields are required.");
      return;
    }

    const formattedBirthDate = `${birthDate.year}-${birthDate.month.padStart(2, '0')}-${birthDate.day.padStart(2, '0')}`;

    if (socket) {
      socket.emit("register", { 
        username, 
        password, 
        email, 
        gender, 
        birthDate: formattedBirthDate 
      }, (res: any) => {
        if (res.success) {
          alert(res.message);
          setAuthTab('login');
          setLoginError(null);
        } else {
          setLoginError(res.message);
        }
      });
    }
  };

  const handleGuestLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;

    if (socket) {
      socket.emit("guest_login", { username }, (res: any) => {
        if (res.success) {
          const { user } = res;
          setUsername(user.username);
          setUserRank(user.rank);
          setAge(user.age);
          setGender(user.gender);
          setAvatar(user.avatar);
          setIsLoggedIn(true);
          setLoginError(null);

          socket.emit("join_room", { 
            room: currentRoom, 
            username: user.username, 
            age: user.age, 
            gender: user.gender, 
            avatar: user.avatar 
          });
        } else {
          setLoginError(res.message);
        }
      });
    }
  };

  const handleFinishLogin = () => {
    setIsLoggedIn(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (socket) {
          socket.emit("update_profile", { username, cover_image: reader.result as string });
          // Update local state if needed, but the server will broadcast or we can just wait for refresh
          // For immediate feedback:
          setViewingProfile(prev => prev ? { ...prev, cover_image: reader.result as string } : null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startMemoryGame = () => {
    const emojis = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍍', '🥝', '🍉'];
    const cards = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji, flipped: false, matched: false }));
    
    setMemoryMatchGame({
      cards,
      flippedIndices: [],
      timeLeft: 30,
      status: 'playing',
      matches: 0
    });
    setIsMemoryMatchOpen(true);
  };

  const startMinesweeper = () => {
    const size = 8;
    const mineCount = 12;
    const board = Array(size).fill(null).map(() => Array(size).fill({ isMine: false, isRevealed: false, neighborMines: 0 }));
    
    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      if (!board[r][c].isMine) {
        board[r][c] = { ...board[r][c], isMine: true };
        minesPlaced++;
      }
    }

    // Calculate neighbors
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!board[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc].isMine) {
                count++;
              }
            }
          }
          board[r][c] = { ...board[r][c], neighborMines: count };
        }
      }
    }

    setMinesweeperGame({
      board,
      status: 'playing',
      revealedCount: 0,
      mineCount
    });
    setIsMinesweeperOpen(true);
  };

  const handleQuickProfile = (targetUsername: string) => {
    if (socket) {
      socket.emit("get_user_profile", targetUsername, (profile: UserInfo | null) => {
        if (profile) {
          setQuickProfileUser(profile);
          setSelectedMessage(null);
        }
      });
    }
  };

  const handleViewProfile = (targetUsername: string) => {
    if (socket) {
      socket.emit("get_user_profile", targetUsername, (profile: UserInfo | null) => {
        if (profile) {
          setViewingProfile(profile);
          setSelectedMessage(null);
        }
      });
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageInput.trim() && socket && username) {
      socket.emit("send_message", {
        room: currentRoom,
        username,
        avatar,
        text: messageInput,
      });
      setMessageInput("");
    }
  };

  const handleSendShout = (e: React.FormEvent) => {
    e.preventDefault();
    if (shoutInput.trim() && socket && username) {
      if (userCurrency.crystals < 50) {
        alert("Not enough Gold for a Global Shout! (Costs 50 Gold)");
        return;
      }
      socket.emit("send_global_shout", { username, text: shoutInput.trim() });
      setShoutInput("");
      setIsShoutModalOpen(false);
    }
  };

  const handleQuote = (msg: Message) => {
    setMessageInput(`"${msg.text}" - @${msg.username} `);
    setSelectedMessage(null);
  };

  const handleReport = (msg: Message) => {
    if (socket && msg.id) {
      const reason = prompt("Why are you reporting this message?");
      if (reason) {
        socket.emit("report_message", { messageId: msg.id, username, reason });
        setSelectedMessage(null);
        alert("Message reported. Staff will review it.");
      }
    }
  };

  const handleDelete = (msg: Message) => {
    if (socket && msg.id) {
      socket.emit("delete_message", { messageId: msg.id, adminUsername: username });
      setSelectedMessage(null);
    }
  };

  const handleViewReports = () => {
    if (isStaff || isOwner) {
      socket?.emit("get_reports", { adminUsername: username });
      setIsReportModalOpen(true);
      setReportView('list');
    }
  };

  const promoteUser = (target: string, rank: string) => {
    if (socket) {
      socket.emit("update_rank", { targetUsername: target, newRank: rank, adminUsername: username });
      // Update local state if viewing profile
      if (viewingProfile && viewingProfile.username === target) {
        setViewingProfile({ ...viewingProfile, rank });
      }
    }
  };

  const switchRoom = (roomId: string) => {
    if (socket && roomId !== currentRoom) {
      setCurrentRoom(roomId);
      setMessages([]);
    }
  };

  const handleResign = (gameId: string, type: string) => {
    if (socket) {
      socket.emit("resign_game", { gameId, type, username });
    }
  };

  const handlePlayAgainRequest = (opponent: string, gameType: string) => {
    if (socket) {
      socket.emit("play_again_request", { opponent, gameType, username });
    }
  };

  const handleRematchAccept = () => {
    if (socket && rematchData) {
      if (rematchData.gameType === 'tictactoe') {
        socket.emit("start_tictactoe", { username, room: currentRoom });
      } else if (rematchData.gameType === 'rps') {
        socket.emit("start_rps", { username, room: currentRoom });
      } else if (rematchData.gameType === 'connect4') {
        socket.emit("start_connect4", { username, room: currentRoom });
      }
      setIsRematchOffered(false);
      setRematchData(null);
    }
  };

  const MemoryMatch = () => {
    const [cards, setCards] = useState<{ id: number, value: string, isFlipped: boolean, isMatched: boolean }[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

    const symbols = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍍', '🥝', '🍉'];

    useEffect(() => {
      const initialCards = [...symbols, ...symbols]
        .sort(() => Math.random() - 0.5)
        .map((symbol, index) => ({
          id: index,
          value: symbol,
          isFlipped: false,
          isMatched: false
        }));
      setCards(initialCards);

      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setGameState('lost');
            socket?.emit("single_player_game_result", { username, gameType: 'memory', won: false });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    const handleCardClick = (id: number) => {
      if (gameState !== 'playing' || flippedCards.length === 2 || cards[id].isFlipped || cards[id].isMatched) return;

      const newCards = [...cards];
      newCards[id].isFlipped = true;
      setCards(newCards);

      const newFlipped = [...flippedCards, id];
      setFlippedCards(newFlipped);

      if (newFlipped.length === 2) {
        setMoves(m => m + 1);
        const [firstId, secondId] = newFlipped;
        if (cards[firstId].value === cards[secondId].value) {
          setTimeout(() => {
            const matchedCards = [...cards];
            matchedCards[firstId].isMatched = true;
            matchedCards[secondId].isMatched = true;
            setCards(matchedCards);
            setFlippedCards([]);
            
            if (matchedCards.every(c => c.isMatched)) {
              setGameState('won');
              socket?.emit("single_player_game_result", { username, gameType: 'memory', won: true });
            }
          }, 300); // Faster flip
        } else {
          setTimeout(() => {
            const resetCards = [...cards];
            resetCards[firstId].isFlipped = false;
            resetCards[secondId].isFlipped = false;
            setCards(resetCards);
            setFlippedCards([]);
          }, 600); // Faster flip
        }
      }
    };

    return (
      <div className="p-6 bg-[#1a1a1a] rounded-3xl border border-white/10 w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black text-white uppercase tracking-tighter">Memory Match</h3>
          <div className={`text-lg font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-indigo-400'}`}>
            {timeLeft}s {timeLeft <= 5 && "LAST STITCH!"}
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-3 mb-6">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCardClick(card.id)}
              className={`aspect-square rounded-xl flex items-center justify-center text-2xl cursor-pointer transition-all duration-300 ${
                card.isFlipped || card.isMatched ? 'bg-indigo-600 rotate-y-180' : 'bg-[#2a2a2a]'
              }`}
            >
              {(card.isFlipped || card.isMatched) ? card.value : '❓'}
            </motion.div>
          ))}
        </div>

        {gameState !== 'playing' && (
          <div className="text-center">
            <h4 className={`text-2xl font-black mb-4 ${gameState === 'won' ? 'text-green-500' : 'text-red-500'}`}>
              {gameState === 'won' ? 'YOU WON! 🎉' : 'GAME OVER ☹️'}
            </h4>
            <p className="text-slate-400 mb-6">
              {gameState === 'won' ? 'You earned 500 crystals!' : 'You earned 1 crystal.'}
            </p>
            <button 
              onClick={() => setIsMemoryMatchOpen(false)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all"
            >
              Close
            </button>
          </div>
        )}
      </div>
    );
  };

  const Minesweeper = () => {
    const size = 8;
    const minesCount = 10;
    const [grid, setGrid] = useState<{ isMine: boolean, isRevealed: boolean, isFlagged: boolean, neighborCount: number }[][]>([]);
    const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

    useEffect(() => {
      const newGrid = Array(size).fill(null).map(() => Array(size).fill(null).map(() => ({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborCount: 0
      })));

      // Place mines
      let placed = 0;
      while (placed < minesCount) {
        const r = Math.floor(Math.random() * size);
        const c = Math.floor(Math.random() * size);
        if (!newGrid[r][c].isMine) {
          newGrid[r][c].isMine = true;
          placed++;
        }
      }

      // Calculate neighbors
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!newGrid[r][c].isMine) {
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (r + dr >= 0 && r + dr < size && c + dc >= 0 && c + dc < size && newGrid[r+dr][c+dc].isMine) {
                  count++;
                }
              }
            }
            newGrid[r][c].neighborCount = count;
          }
        }
      }
      setGrid(newGrid);
    }, []);

    const revealCell = (r: number, c: number) => {
      if (gameState !== 'playing' || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

      const newGrid = [...grid.map(row => [...row])];
      if (newGrid[r][c].isMine) {
        setGameState('lost');
        socket?.emit("single_player_game_result", { username, gameType: 'minesweeper', won: false });
        // Reveal all mines
        newGrid.forEach(row => row.forEach(cell => { if (cell.isMine) cell.isRevealed = true; }));
      } else {
        const floodFill = (row: number, col: number) => {
          if (row < 0 || row >= size || col < 0 || col >= size || newGrid[row][col].isRevealed) return;
          newGrid[row][col].isRevealed = true;
          if (newGrid[row][col].neighborCount === 0) {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                floodFill(row + dr, col + dc);
              }
            }
          }
        };
        floodFill(r, c);
        
        // Check win
        const unrevealedSafe = newGrid.flat().filter(cell => !cell.isMine && !cell.isRevealed).length;
        if (unrevealedSafe === 0) {
          setGameState('won');
          socket?.emit("single_player_game_result", { username, gameType: 'minesweeper', won: true });
        }
      }
      setGrid(newGrid);
    };

    return (
      <div className="p-6 bg-[#1a1a1a] rounded-3xl border border-white/10 w-full max-w-md">
        <h3 className="text-xl font-black text-white uppercase tracking-tighter mb-6">Minesweeper</h3>
        <div className="grid grid-cols-8 gap-1 mb-6">
          {grid.map((row, r) => row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              onClick={() => revealCell(r, c)}
              className={`aspect-square flex items-center justify-center text-xs font-bold rounded cursor-pointer transition-all ${
                cell.isRevealed 
                  ? (cell.isMine ? 'bg-red-500' : 'bg-white/10 text-white') 
                  : 'bg-[#2a2a2a] hover:bg-[#3a3a3a]'
              }`}
            >
              {cell.isRevealed && !cell.isMine && cell.neighborCount > 0 && cell.neighborCount}
              {cell.isRevealed && cell.isMine && '💣'}
            </div>
          )))}
        </div>
        {gameState !== 'playing' && (
          <div className="text-center">
            <h4 className={`text-2xl font-black mb-4 ${gameState === 'won' ? 'text-green-500' : 'text-red-500'}`}>
              {gameState === 'won' ? 'YOU WON! 🎉' : 'BOOM! ☹️'}
            </h4>
            <p className="text-slate-400 mb-6">
              {gameState === 'won' ? 'You earned 500 crystals!' : 'You earned 1 crystal.'}
            </p>
            <button 
              onClick={() => setIsMinesweeperOpen(false)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all"
            >
              Close
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleLogout = () => {
    if (socket) {
      socket.emit("logout");
    }
    localStorage.removeItem("chat_user");
    setIsLoggedIn(false);
    setLoginStep(0);
    setUsername("");
    setAvatar(AVATARS[0]);
    setAge(18);
    setGender("other");
    setUserRank("E Rank");
    setUserCurrency({ crystals: 0, rubies: 0, tokens: 0 });
    setMessages([]);
    setPrivateMessages([]);
    setIsUserMenuOpen(false);
    setViewingProfile(null);
    setQuickProfileUser(null);
  };

  if (isKicked && kickInfo) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex flex-col items-center justify-center p-4 font-sans text-white">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-[#12121e] rounded-[32px] p-10 border border-red-500/20 text-center shadow-2xl"
        >
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Ban className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">You've been kicked!</h1>
          <div className="bg-white/5 rounded-2xl p-6 mb-8 text-left">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Reason:</p>
            <p className="text-slate-300 text-sm leading-relaxed">{kickInfo.reason || "No reason provided."}</p>
          </div>
          <div className="flex flex-col items-center gap-2 mb-8">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Time remaining:</p>
            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-500">
              {kickInfo.timeLeft} <span className="text-sm uppercase">Minutes</span>
            </div>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-full transition-all border border-white/10 uppercase tracking-widest text-xs"
          >
            Try Rejoining
          </button>
        </motion.div>
      </div>
    );
  }

  if (!isLoggedIn) {
    const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const years = Array.from({ length: 100 }, (_, i) => (new Date().getFullYear() - i).toString());

    return (
      <div className="min-h-screen bg-[#0a0a1a] bg-gradient-to-b from-[#0a0a1a] via-[#1a0a2a] to-[#0a0a1a] flex flex-col items-center justify-center p-4 font-sans text-white overflow-y-auto">
        <div className="mb-8 text-center max-w-md">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 uppercase tracking-tighter">
            Welcome To The Chat
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed px-4">
            Our chat community gives you the opportunity of making new friends and sharing fun moments with other people.
          </p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[400px] bg-[#12121e] rounded-[32px] shadow-2xl overflow-hidden border border-white/5"
        >
          {/* Tabs */}
          <div className="flex border-b border-white/5">
            {[
              { id: 'login', label: 'Login', icon: <LogIn className="w-5 h-5" /> },
              { id: 'register', label: 'Register', icon: <UserPlus className="w-5 h-5" /> },
              { id: 'guest', label: 'Guest', icon: <Ghost className="w-5 h-5" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setAuthTab(tab.id as any);
                  setLoginError(null);
                }}
                className={`flex-1 py-6 flex flex-col items-center gap-2 transition-all relative ${
                  authTab === tab.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab.icon}
                <span className="text-xs font-bold uppercase tracking-widest">{tab.label}</span>
                {authTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-purple-600"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="p-8">
            {loginError && (
              <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 text-xs p-3 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {loginError}
              </div>
            )}

            <AnimatePresence mode="wait">
              {authTab === 'login' && (
                <motion.form 
                  key="login"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onSubmit={handleLogin}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Username</label>
                    <div className="relative">
                      <input 
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username/Email"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 pr-14 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <button type="button" className="text-xs font-bold text-slate-500 hover:text-cyan-400 transition-colors">
                      Forgot password?
                    </button>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-black rounded-full transition-all shadow-xl shadow-purple-900/20 flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                  >
                    <Rocket className="w-5 h-5" />
                    Login
                  </button>
                </motion.form>
              )}

              {authTab === 'register' && (
                <motion.form 
                  key="register"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onSubmit={handleRegister}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Username</label>
                    <input 
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 pr-14 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Gender</label>
                    <select 
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-[#1e1e2e] border border-white/10 rounded-2xl py-4 px-5 text-white focus:ring-2 focus:ring-cyan-500 transition-all outline-none appearance-none"
                    >
                      <option value="boy">Male</option>
                      <option value="girl">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Birth date</label>
                    <div className="grid grid-cols-3 gap-2">
                      <select 
                        value={birthDate.day}
                        onChange={(e) => setBirthDate({...birthDate, day: e.target.value})}
                        className="bg-[#1e1e2e] border border-white/10 rounded-xl py-3 px-2 text-white text-xs outline-none"
                        required
                      >
                        <option value="">Day</option>
                        {days.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <select 
                        value={birthDate.month}
                        onChange={(e) => setBirthDate({...birthDate, month: e.target.value})}
                        className="bg-[#1e1e2e] border border-white/10 rounded-xl py-3 px-2 text-white text-xs outline-none"
                        required
                      >
                        <option value="">Month</option>
                        {months.map((m, i) => <option key={m} value={(i+1).toString()}>{m}</option>)}
                      </select>
                      <select 
                        value={birthDate.year}
                        onChange={(e) => setBirthDate({...birthDate, year: e.target.value})}
                        className="bg-[#1e1e2e] border border-white/10 rounded-xl py-3 px-2 text-white text-xs outline-none"
                        required
                      >
                        <option value="">Year</option>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-black rounded-full transition-all shadow-xl shadow-purple-900/20 flex items-center justify-center gap-2 uppercase tracking-widest text-sm mt-4"
                  >
                    <UserPlus className="w-5 h-5" />
                    Register
                  </button>

                  <p className="text-[10px] text-center text-slate-500 mt-4">
                    By registering, you agree to the <button type="button" className="text-cyan-400 hover:underline">Terms of Use</button>
                  </p>
                </motion.form>
              )}

              {authTab === 'guest' && (
                <motion.form 
                  key="guest"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onSubmit={handleGuestLogin}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Nickname</label>
                    <input 
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Guest Nickname"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-cyan-500 transition-all outline-none"
                      required
                    />
                  </div>

                  <p className="text-xs text-slate-400 text-center leading-relaxed">
                    Guest accounts are temporary and don't require a password. Some features may be restricted.
                  </p>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-slate-600 to-slate-800 hover:from-slate-500 hover:to-slate-700 text-white font-black rounded-full transition-all shadow-xl flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                  >
                    <Ghost className="w-5 h-5" />
                    Enter as Guest
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  const staffRanks = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'];
  const userRanks = ['X Rank', 'S Rank', 'A Rank', 'B Rank', 'C Rank', 'D Rank', 'E Rank'];

  const isStaff = staffRanks.includes(userRank);
  const isOwner = userRank === 'Captain' || username.toLowerCase() === 'infinity';
  const isEorDRank = userRank === 'E Rank' || userRank === 'D Rank';
  const isERank = userRank === 'E Rank';

  return (
    <div className="h-screen bg-[#121212] flex overflow-hidden font-sans text-white">
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 60, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-[#1a1a1a] border-r border-[#2a2a2a] flex flex-col items-center py-6 gap-6 overflow-hidden flex-shrink-0 relative z-50"
          >
            <button 
              onClick={() => setShowRoomList(!showRoomList)}
              className={`p-2 rounded-xl transition-all ${showRoomList ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Rooms"
            >
              <Home className="w-5 h-5" />
            </button>

            <button 
              onClick={() => {
                setShowFriendsWall(!showFriendsWall);
                setHasNewPost(false);
              }}
              className={`p-2 rounded-xl transition-all relative ${showFriendsWall ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Friends Wall"
            >
              <Rss className="w-5 h-5" />
              {hasNewPost && (
                <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1a1a1a]" />
              )}
            </button>

            <button 
              onClick={() => {
                setShowNews(!showNews);
                setHasNewNews(false);
              }}
              className={`p-2 rounded-xl transition-all relative ${showNews ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="News"
            >
              <Newspaper className="w-5 h-5" />
              {hasNewNews && (
                <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1a1a1a]" />
              )}
            </button>

            <button 
              onClick={() => setShowGames(!showGames)}
              className={`p-2 rounded-xl transition-all ${showGames ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Games"
            >
              <Dices className="w-5 h-5" />
            </button>

            <button 
              onClick={() => setShowRanks(!showRanks)}
              className={`p-2 rounded-xl transition-all ${showRanks ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Ranks"
            >
              <Medal className="w-5 h-5" />
            </button>

            <button 
              onClick={() => setIsBuyRankOpen(true)}
              className={`p-2 rounded-xl transition-all ${isBuyRankOpen ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Buy Ranks"
            >
              <Diamond className="w-5 h-5" />
            </button>

            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-xl transition-all ${showNotifications ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
            </button>

            <div className="mt-auto flex flex-col gap-4 items-center">
              <button 
                onClick={() => setShowOnlineUsers(!showOnlineUsers)}
                className={`p-2 rounded-xl transition-all ${showOnlineUsers ? 'bg-green-600 text-white shadow-lg shadow-green-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                title="Online Users"
              >
                <Users className="w-5 h-5" />
              </button>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-600 hover:text-white transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="h-[50px] bg-[#1a1a1a] border-b border-[#2a2a2a] flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-[#2a2a2a] rounded-lg transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-bold text-base">TeenChat</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <button onClick={() => setIsInboxOpen(true)} className="text-slate-400 hover:text-white transition-colors"><Mail className="w-5 h-5" /></button>
            <button 
              onClick={() => setIsFriendRequestOpen(true)} 
              className="text-slate-400 hover:text-white transition-colors relative"
            >
              <UserPlus className="w-5 h-5" />
              {friendRequests.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-[8px] font-black flex items-center justify-center rounded-full border-2 border-[#1a1a1a]">
                  {friendRequests.length}
                </span>
              )}
            </button>
            <button className="text-slate-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              {(isStaff || isOwner) && hasReports && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            {/* Flag only for staff */}
            {(isStaff || isOwner) && (
              <button 
                onClick={handleViewReports}
                className={`transition-colors relative ${hasReports ? 'text-red-500' : 'text-slate-400 hover:text-red-500'}`}
              >
                <Flag className="w-5 h-5" />
                {hasReports && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                )}
              </button>
            )}
            <button 
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="w-8 h-8 rounded-full overflow-hidden border border-[#3a3a3a] hover:border-indigo-500 transition-colors relative"
            >
              <img src={avatar} alt="Me" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#1a1a1a] rounded-full flex items-center justify-center">
                <div className="w-1 h-1 bg-white rounded-full" />
              </div>
            </button>
          </div>
        </header>

        {/* Global Shouts Banner */}
        <AnimatePresence>
          {globalShouts.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-indigo-600/20 border-b border-indigo-500/30 overflow-hidden"
            >
              <div className="px-6 py-2 flex items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="bg-indigo-500 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter animate-pulse">Global Shout</div>
                </div>
                <div className="flex-1 overflow-hidden relative h-5">
                  <div className="flex items-center gap-8 whitespace-nowrap animate-marquee absolute">
                    {[...globalShouts, ...globalShouts, ...globalShouts].map((shout, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <span className="font-black text-indigo-400">{shout.username}:</span>
                        <span className="text-white font-medium">{shout.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Body */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Right Sidebar - Full Screen Sliding Panels */}
          <AnimatePresence>
            {showRoomList && (
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-0 z-[100] bg-[#1a1a1a] flex flex-col"
              >
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#1a1a1a]">
                  <h2 className="text-lg font-bold text-white">Room list</h2>
                  <button onClick={() => setShowRoomList(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="p-4 bg-[#1a1a1a]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search" 
                      className="w-full bg-[#252525] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {rooms.map(room => (
                    <div 
                      key={room.id}
                      onClick={() => {
                        setCurrentRoom(room.id);
                        setShowRoomList(false);
                      }}
                      className="flex items-start gap-4 p-3 hover:bg-white/5 rounded-2xl transition-all cursor-pointer group"
                    >
                      <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg">
                        <img src={(room as any).image || "https://picsum.photos/seed/room/200/200"} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{room.name}</h3>
                          <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold">
                            <span>{room.id === 'staff' ? 0 : 3}</span>
                            <Users className="w-3 h-3" />
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-2">{room.description}</p>
                        <div className="flex items-center gap-2">
                          {room.id === 'staff' ? (
                            <div className="flex items-center gap-1 bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded text-[9px] font-bold">
                              <Shield className="w-2.5 h-2.5" />
                              <Plus className="w-2.5 h-2.5" />
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded text-[9px] font-bold">
                              <Smartphone className="w-2.5 h-2.5" />
                              <Plus className="w-2.5 h-2.5" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showOnlineUsers && (
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-y-0 right-0 w-72 z-[100] bg-[#1a1a1a] border-l border-white/5 flex flex-col shadow-2xl"
              >
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#1a1a1a]">
                  <h2 className="text-lg font-bold text-white">Menu</h2>
                  <button onClick={() => setShowOnlineUsers(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button 
                      onClick={() => {
                        setShowFriendsWall(true);
                        setShowOnlineUsers(false);
                        setHasNewPost(false);
                      }}
                      className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all relative group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                        <Rss className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Wall</span>
                      {hasNewPost && (
                        <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1a1a1a]" />
                      )}
                    </button>

                    <button 
                      onClick={() => {
                        setShowNews(true);
                        setShowOnlineUsers(false);
                        setHasNewNews(false);
                      }}
                      className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all relative group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                        <Newspaper className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">News</span>
                      {hasNewNews && (
                        <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1a1a1a]" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-2">Online Users ({onlineUsers.length})</h3>
                    {onlineUsers.map((user) => (
                      <button 
                        key={user.username}
                        onClick={() => handleQuickProfile(user.username)}
                        className="w-full flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-all group"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10">
                          <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">{user.username}</div>
                          <div className="text-[9px] text-slate-500 uppercase tracking-tighter">{user.rank}</div>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showFriendsWall && (
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-0 z-[100] bg-[#1a1a1a] flex flex-col"
              >
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#1a1a1a]">
                  <h2 className="text-lg font-bold text-white">Friends wall</h2>
                  <button onClick={() => setShowFriendsWall(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  <button 
                    onClick={() => setIsAddPostOpen(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>

                  <div className="space-y-6">
                    {wallPosts.filter(post => 
                      post.username === username || 
                      friends.some(f => f.sender === post.username || f.receiver === post.username)
                    ).length === 0 ? (
                      <div className="text-center py-20 text-slate-500 italic text-sm">No posts on your wall yet.</div>
                    ) : (
                      wallPosts.filter(post => 
                        post.username === username || 
                        friends.some(f => f.sender === post.username || f.receiver === post.username)
                      ).map((post, idx) => (
                        <div key={idx} className="space-y-3">
                          <div className="flex items-start gap-3">
                            <img src={post.avatar} alt="" className="w-10 h-10 rounded-full border border-white/10" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-indigo-400">{post.username}</span>
                                <button className="text-slate-500 hover:text-white"><MoreHorizontal className="w-4 h-4" /></button>
                              </div>
                              <div className="text-[10px] text-slate-500">{post.timestamp}</div>
                            </div>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{post.text}</p>
                          {post.media && (
                            <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/20">
                              <img src={post.media} alt="" className="w-full h-auto max-h-[300px] object-contain" />
                            </div>
                          )}
                          <div className="flex items-center gap-4 py-2">
                            <div className="flex items-center gap-1.5 text-slate-400 hover:text-blue-400 cursor-pointer transition-colors">
                              <Heart className="w-4 h-4" /> <span className="text-xs font-bold">0</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 cursor-pointer transition-colors">
                              <Heart className="w-4 h-4 fill-red-500 text-red-500" /> <span className="text-xs font-bold">0</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400 hover:text-yellow-400 cursor-pointer transition-colors">
                              <Smile className="w-4 h-4" /> <span className="text-xs font-bold">0</span>
                            </div>
                          </div>
                          <div className="relative">
                            <input 
                              type="text" 
                              placeholder="Type your comment" 
                              className="w-full bg-[#252525] border border-white/5 rounded-2xl py-2 px-4 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showNews && (
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-0 z-[100] bg-[#1a1a1a] flex flex-col"
              >
                <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#1a1a1a]">
                  <h2 className="text-lg font-bold text-white">News</h2>
                  <button onClick={() => setShowNews(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  {isStaff && (
                    <button 
                      onClick={() => setIsAddNewsOpen(true)}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  )}

                  <div className="space-y-8">
                    {news.length === 0 ? (
                      <div className="text-center py-20 text-slate-500 italic text-sm">No news posted yet.</div>
                    ) : (
                      news.map((item, idx) => (
                        <div key={idx} className="space-y-3">
                          <div className="flex items-start gap-3">
                            <img src={item.avatar} alt="" className="w-10 h-10 rounded-full border border-white/10" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-white">{item.username}</span>
                                <button className="text-slate-500 hover:text-white"><MoreHorizontal className="w-4 h-4" /></button>
                              </div>
                              <div className="text-[10px] text-slate-500">{item.timestamp}</div>
                            </div>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{item.text}</p>
                          {item.media && (
                            <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/20">
                              <img src={item.media} alt="" className="w-full h-auto max-h-[300px] object-contain" />
                            </div>
                          )}
                          <div className="flex items-center gap-4 py-2">
                            <div className="flex items-center gap-1.5 text-slate-400 hover:text-blue-400 cursor-pointer transition-colors">
                              <Heart className="w-4 h-4" /> <span className="text-xs font-bold">0</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 cursor-pointer transition-colors">
                              <Heart className="w-4 h-4 fill-red-500 text-red-500" /> <span className="text-xs font-bold">0</span>
                            </div>
                          </div>
                          <div className="relative">
                            <input 
                              type="text" 
                              placeholder="Type your comment" 
                              className="w-full bg-[#252525] border border-white/5 rounded-2xl py-2 px-4 text-xs focus:outline-none focus:border-indigo-500 transition-all"
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages Area */}
          <main className="flex-1 flex flex-col bg-[#0f0f0f] relative overflow-hidden">
            {/* Diagonal Pattern Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff, #fff 1px, transparent 1px, transparent 10px)' }}></div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide relative z-10">
              {messages.map((msg, idx) => {
                // Simple quote detection: "text" - @username
                const quoteMatch = msg.text.match(/^"(.+)" - @(\w+)\s*(.*)$/);
                const isQuote = !!quoteMatch;
                const quoteText = quoteMatch ? quoteMatch[1] : "";
                const quotedUser = quoteMatch ? quoteMatch[2] : "";
                const remainingText = quoteMatch ? quoteMatch[3] : msg.text;

                return (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedMessage(msg)}
                    className="flex gap-3 group cursor-pointer"
                  >
                    <div className="flex-shrink-0">
                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickProfile(msg.username);
                        }}
                        className={`w-10 h-10 rounded-full overflow-hidden border-2 shadow-xl flex items-center justify-center bg-[#1a1a1a] ${
                        msg.gender === 'girl' ? 'border-pink-500' :
                        msg.gender === 'boy' ? 'border-blue-500' :
                        'border-slate-500'
                      }`}>
                        {msg.avatar.length > 2 ? (
                          <img src={msg.avatar} alt={msg.username} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl">{msg.avatar}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {msg.rank === 'owner' && <Crown className="w-3 h-3 text-amber-400" />}
                          {msg.rank === 'staff' && <Shield className="w-3 h-3 text-indigo-400" />}
                          {msg.rank === 'bot' && <span className="text-xs">🎭</span>}
                          {getRankIcon(msg.rank) && msg.rank !== 'bot' && <span className="text-xs">{getRankIcon(msg.rank)}</span>}
                          <span 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickProfile(msg.username);
                            }}
                            className={`font-bold text-sm hover:underline cursor-pointer ${
                            msg.rank === 'owner' ? "text-amber-400" : 
                            msg.rank === 'staff' ? "text-indigo-400" : 
                            msg.rank === 'bot' ? "text-pink-400" :
                            "text-indigo-300"
                          }`}>
                            {msg.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-500 font-medium">
                            {new Date(msg.timestamp).toLocaleDateString([], { day: '2-digit', month: '2-digit' })} {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                          </span>
                          <MoreHorizontal className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                        </div>
                      </div>

                      {isQuote && (
                        <div className="bg-[#2a2a2a] rounded-xl p-2 mb-2 border border-white/5 max-w-md">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-5 h-5 rounded-full bg-slate-700 overflow-hidden">
                              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${quotedUser}`} alt="" className="w-full h-full object-cover" />
                            </div>
                            <span className="text-[10px] font-bold text-slate-300">{quotedUser}</span>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2">{quoteText}</p>
                        </div>
                      )}

                      <div className={`text-sm leading-relaxed ${
                        msg.text.toLowerCase().includes('irritating') ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)] font-bold' :
                        msg.text.toLowerCase().includes('love') ? 'text-blue-500 font-medium' :
                        (msg.text.startsWith('*') || msg.text.includes('Brooo')) ? 'italic text-pink-400 font-bold' :
                        'text-slate-200'
                      }`}>
                        {msg.text.startsWith('[Tic-Tac-Toe]') ? (
                          <div className="space-y-2">
                            <p>{msg.text.split('(Join Game:')[0]}</p>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (expiredGames.has(msg.id)) return;
                                const gameId = msg.text.match(/Join Game:(\w+)/)?.[1];
                                if (gameId && socket) {
                                  socket.emit("join_tictactoe", { username, gameId }, (res: any) => {
                                    if (!res.success) {
                                      alert(res.message);
                                    }
                                  });
                                }
                              }}
                              disabled={expiredGames.has(msg.id)}
                              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-lg ${
                                expiredGames.has(msg.id) 
                                ? 'bg-red-600/20 text-red-500 border border-red-500/50 cursor-not-allowed' 
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                              }`}
                            >
                              {expiredGames.has(msg.id) ? 'Expired' : 'Tap to join'}
                            </button>
                          </div>
                        ) : msg.text.startsWith('[RPS]') ? (
                          <div className="space-y-2">
                            <p>{msg.text.split('(Join Game:')[0]}</p>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (expiredGames.has(msg.id)) return;
                                const gameId = msg.text.match(/Join Game:(\w+)/)?.[1];
                                if (gameId && socket) {
                                  socket.emit("join_rps", { username, gameId }, (res: any) => {
                                    if (!res.success) {
                                      alert(res.message);
                                    }
                                  });
                                }
                              }}
                              disabled={expiredGames.has(msg.id)}
                              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-lg ${
                                expiredGames.has(msg.id) 
                                ? 'bg-red-600/20 text-red-500 border border-red-500/50 cursor-not-allowed' 
                                : 'bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/20'
                              }`}
                            >
                              {expiredGames.has(msg.id) ? 'Expired' : 'Tap to join'}
                            </button>
                          </div>
                        ) : msg.text.startsWith('[Connect4]') ? (
                          <div className="space-y-2">
                            <p>{msg.text.split('(Join Game:')[0]}</p>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                if (expiredGames.has(msg.id)) return;
                                const gameId = msg.text.match(/Join Game:(\w+)/)?.[1];
                                if (gameId && socket) {
                                  socket.emit("join_connect4", { username, gameId }, (res: any) => {
                                    if (!res.success) {
                                      alert(res.message);
                                    }
                                  });
                                }
                              }}
                              disabled={expiredGames.has(msg.id)}
                              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-lg ${
                                expiredGames.has(msg.id) 
                                ? 'bg-red-600/20 text-red-500 border border-red-500/50 cursor-not-allowed' 
                                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20'
                              }`}
                            >
                              {expiredGames.has(msg.id) ? 'Expired' : 'Tap to join'}
                            </button>
                          </div>
                        ) : remainingText}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar - Replica Style */}
            <div className="p-3 bg-[#1a1a1a] border-t border-[#2a2a2a] z-10">
              <form onSubmit={handleSendMessage} className="flex items-center gap-4 bg-[#2a2a2a] rounded-full px-4 py-2">
                <button 
                  type="button" 
                  onClick={() => setIsShoutModalOpen(true)}
                  className="text-amber-400 hover:text-amber-300 transition-colors"
                  title="Global Shout (50 Gold)"
                >
                  <Rss className="w-5 h-5" />
                </button>
                <button type="button" className="text-slate-400 hover:text-white"><Plus className="w-5 h-5" /></button>
                <div className="relative group/mood">
                  <button type="button" className="text-slate-400 hover:text-white"><Smile className="w-5 h-5" /></button>
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover/mood:grid grid-cols-4 gap-1 p-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-50">
                    {['😊', '😎', '🔥', '💀', '🤡', '🥺', '😡', '😴', '❤️', '✨', '🎉', '👋'].map(m => (
                      <button 
                        key={m} 
                        type="button"
                        onClick={() => setMessageInput(prev => prev + m)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors text-lg"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <input 
                  type="text" 
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e as any);
                    }
                  }}
                  placeholder="Type here..."
                  className="flex-1 bg-transparent border-none text-white placeholder:text-slate-600 focus:ring-0 outline-none text-sm"
                />
                <button type="button" className="text-slate-400 hover:text-white"><Mic className="w-5 h-5" /></button>
                <button 
                  type="submit" 
                  disabled={!messageInput.trim()}
                  className="text-indigo-500 hover:text-indigo-400 disabled:opacity-30 transition-all"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>

            {/* Bottom-most Bar */}
            <div className="h-[50px] bg-[#121212] border-t border-[#2a2a2a] flex items-center justify-between px-6 z-10">
              <button className="text-slate-500 hover:text-white transition-colors"><Play className="w-5 h-5" /></button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowOnlineUsers(!showOnlineUsers);
                }}
                className={`p-2 rounded-lg transition-all relative ${showOnlineUsers ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:text-white hover:bg-[#2a2a2a]'}`}
                title="Online Users"
              >
                <Menu className="w-5 h-5" />
                {(hasNewPost || hasNewNews) && (
                  <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#121212]" />
                )}
              </button>
            </div>

            {/* Message Action Modal */}
            <AnimatePresence>
              {selectedMessage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="w-full max-w-xs bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden shadow-2xl"
                  >
                    <div className="p-3 border-b border-[#2a2a2a] flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Message Actions</span>
                      <button onClick={() => setSelectedMessage(null)} className="text-slate-500 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-1.5 space-y-1">
                      <button 
                        onClick={() => handleQuickProfile(selectedMessage.username)}
                        className="w-full flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-200 text-xs font-medium"
                      >
                        <User className="w-3.5 h-3.5 text-emerald-400" /> View Profile
                      </button>
                      <button 
                        onClick={() => handleQuote(selectedMessage)}
                        className="w-full flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-200 text-xs font-medium"
                      >
                        <Mail className="w-3.5 h-3.5 text-indigo-400" /> Quote to this message
                      </button>
                      
                      {isStaff || isOwner ? (
                        <button 
                          onClick={() => handleDelete(selectedMessage)}
                          className="w-full flex items-center gap-3 p-2 hover:bg-red-500/10 text-red-400 rounded-xl transition-colors text-xs font-medium"
                        >
                          <X className="w-3.5 h-3.5" /> Delete this message
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleReport(selectedMessage)}
                          className="w-full flex items-center gap-3 p-2 hover:bg-red-500/10 text-red-400 rounded-xl transition-colors text-xs font-medium"
                        >
                          <Flag className="w-3.5 h-3.5" /> Report this content
                        </button>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Profile Modal */}
            <AnimatePresence>
              {viewingProfile && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="w-full max-w-[320px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-[24px] overflow-hidden shadow-2xl"
                  >
                    <div className="relative h-32">
                      <img 
                        src={viewingProfile.cover_image || "https://picsum.photos/seed/cover/400/200"} 
                        alt="Cover" 
                        className="w-full h-full object-cover opacity-50"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#1a1a1a]" />
                      
                      <button 
                        onClick={() => setViewingProfile(null)}
                        className="absolute top-3 right-3 p-1.5 bg-black/40 hover:bg-black/60 rounded-full text-white transition-colors z-10"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      {(viewingProfile.username === username || isStaff || isOwner) && (
                        <button 
                          onClick={() => {
                            setViewingProfile(null);
                            setIsEditProfileOpen(true);
                          }}
                          className="absolute top-3 left-3 p-1.5 bg-black/40 hover:bg-black/60 rounded-full text-white transition-colors z-10"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    
                    <div className="px-6 pb-6 -mt-10 text-center">
                      <div className={`w-20 h-20 mx-auto rounded-full border-4 shadow-2xl overflow-hidden bg-[#1a1a1a] ${
                        viewingProfile.gender === 'girl' ? 'border-pink-500' :
                        viewingProfile.gender === 'boy' ? 'border-blue-500' :
                        'border-slate-500'
                      }`}>
                        {viewingProfile.avatar && viewingProfile.avatar.length > 2 ? (
                          <img src={viewingProfile.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl bg-slate-800">
                            {viewingProfile.avatar || '👤'}
                          </div>
                        )}
                      </div>
                      
                      <h2 className="mt-3 text-xl font-black text-white flex items-center justify-center gap-2">
                        {viewingProfile.username}
                        {getRankIcon(viewingProfile.rank) && <span className="text-lg">{getRankIcon(viewingProfile.rank)}</span>}
                      </h2>
                      
                      <div className="mt-1 text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em]">
                        {viewingProfile.rank}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                          <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Age</div>
                          <div className="text-base font-bold text-slate-200">{viewingProfile.age || '??'}</div>
                        </div>
                        <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                          <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Gender</div>
                          <div className="text-base font-bold text-slate-200 capitalize">{viewingProfile.gender || 'Other'}</div>
                        </div>
                      </div>

                      {viewingProfile.username !== username && !isStaff && !isOwner && (
                        <button 
                          onClick={() => {
                            const reason = prompt("Why are you reporting this profile?");
                            if (reason && socket) {
                              socket.emit("report_profile", { targetUsername: viewingProfile.username, reporterUsername: username, reason });
                              alert("Profile reported. Staff will review it.");
                            }
                          }}
                          className="mt-4 w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all border border-red-500/20 group"
                        >
                          <Flag className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span className="text-xs font-black uppercase tracking-widest">Report Profile</span>
                        </button>
                      )}

                      {/* Promotion Controls removed as per user request */}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {/* Removed Online Users Popup */}
            </AnimatePresence>

            {/* Quick Profile Popover */}
            <AnimatePresence>
              {quickProfileUser && (
                <div 
                  className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                  onClick={() => setQuickProfileUser(null)}
                >
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[280px] bg-[#121212] rounded-[28px] overflow-hidden shadow-2xl border border-white/5"
                  >
                    {/* Top Section with Avatar and Info */}
                    <div className="relative pt-10 pb-6 px-4 flex flex-col items-center">
                      {/* Star Badge */}
                      <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                        <div className="w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(251,191,36,0.4)]">
                          <span className="text-[10px] font-black text-black">⭐</span>
                        </div>
                        <span className="text-xs font-bold text-white">{quickProfileUser.stars || 0}</span>
                      </div>

                      {/* Avatar */}
                      <div className="relative mb-4">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white/20 p-1 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 shadow-2xl">
                          <div className="w-full h-full rounded-full overflow-hidden bg-[#1a1a1a]">
                            {quickProfileUser.avatar && quickProfileUser.avatar.length > 2 ? (
                              <img src={quickProfileUser.avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-4xl">{quickProfileUser.avatar || '👤'}</div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* User Details */}
                      <div className="text-center">
                        <h3 className="text-xl font-black text-white tracking-tight mb-0.5">{quickProfileUser.username}</h3>
                        <p className="text-sm text-slate-400 font-medium mb-2">
                          {quickProfileUser.gender === 'girl' ? 'Female' : quickProfileUser.gender === 'boy' ? 'Male' : 'Other'}
                        </p>
                        <div className="text-2xl">
                          {quickProfileUser.country === 'GH' ? '🇬🇭' : 
                           quickProfileUser.country === 'US' ? '🇺🇸' : 
                           quickProfileUser.country === 'GB' ? '🇬🇧' : 
                           quickProfileUser.country === 'NG' ? '🇳🇬' : '🌍'}
                        </div>
                      </div>
                    </div>

                    {/* Actions List */}
                    <div className="bg-white/5 p-1">
                      <button 
                        onClick={() => {
                          handleViewProfile(quickProfileUser.username);
                          setQuickProfileUser(null);
                        }}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 hover:bg-white/5 rounded-2xl transition-all group"
                      >
                        <User className="w-5 h-5 text-slate-400 group-hover:text-white" />
                        <span className="text-sm font-bold text-slate-300 group-hover:text-white">View profile</span>
                      </button>

                      <button 
                        onClick={() => {
                          setSelectedPrivateUser(quickProfileUser.username);
                          setIsInboxOpen(true);
                          setQuickProfileUser(null);
                          if (socket) {
                            socket.emit("get_private_messages", { user1: username, user2: quickProfileUser.username }, (msgs: any[]) => {
                              setPrivateMessages(msgs);
                            });
                          }
                        }}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 hover:bg-white/5 rounded-2xl transition-all group"
                      >
                        <MessagesSquare className="w-5 h-5 text-cyan-400 group-hover:text-cyan-300" />
                        <span className="text-sm font-bold text-slate-300 group-hover:text-white">Private</span>
                      </button>

                      <button 
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 hover:bg-white/5 rounded-2xl transition-all group"
                      >
                        <Phone className="w-5 h-5 text-lime-500 group-hover:text-lime-400" />
                        <span className="text-sm font-bold text-slate-300 group-hover:text-white">Call</span>
                      </button>

                      <button 
                        onClick={() => {
                          setActionMenuUser(quickProfileUser);
                          setIsActionMenuOpen(true);
                          setQuickProfileUser(null);
                        }}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 hover:bg-white/5 rounded-2xl transition-all group"
                      >
                        <Check className="w-5 h-5 text-red-500 group-hover:text-red-400" />
                        <span className="text-sm font-bold text-slate-300 group-hover:text-white">Action</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Action Menu Modal (The one requested in the screenshot) */}
            <AnimatePresence>
              {isActionMenuOpen && actionMenuUser && (
                <div 
                  className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                  onClick={() => setIsActionMenuOpen(false)}
                >
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[320px] bg-[#1a1a1a] rounded-[24px] overflow-hidden shadow-2xl border border-white/5"
                  >
                    {/* Header */}
                    <div className="p-4 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
                          {actionMenuUser.avatar && actionMenuUser.avatar.length > 2 ? (
                            <img src={actionMenuUser.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-xl">{actionMenuUser.avatar || '👤'}</div>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-white tracking-tight">{actionMenuUser.username}</h3>
                      </div>
                      <button 
                        onClick={() => setIsActionMenuOpen(false)}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5 text-slate-400" />
                      </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-6 px-4 py-3 border-b border-white/5">
                      {(isStaff || isOwner ? ['Global', 'Main', 'Room'] : ['Global']).map(tab => (
                        <button
                          key={tab}
                          onClick={() => setActionMenuTab(tab)}
                          className={`text-sm font-bold transition-colors ${
                            actionMenuTab === tab ? 'text-white bg-white/10 px-3 py-1.5 rounded-xl' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Actions List */}
                    <div className="p-2 space-y-1">
                      {actionMenuTab === 'Global' && (
                        <>
                          <button 
                            onClick={() => {
                              if (isERank) {
                                alert("E Rank cannot private message anyone.");
                                return;
                              }
                              if (userRank === 'D Rank' && staffRanks.includes(actionMenuUser.rank)) {
                                alert("D Rank can only private message users, not staff.");
                                return;
                              }
                              setSelectedPrivateUser(actionMenuUser.username);
                              setIsInboxOpen(true);
                              setIsActionMenuOpen(false);
                              if (socket) {
                                socket.emit("get_private_messages", { user1: username, user2: actionMenuUser.username }, (msgs: any[]) => {
                                  setPrivateMessages(msgs);
                                });
                              }
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <MessagesSquare className="w-5 h-5 text-white" />
                            <span className="text-sm font-bold text-slate-200">Private</span>
                          </button>

                          <button 
                            onClick={() => {
                              setIsShareWalletOpen(true);
                              setShareWalletStep(1);
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Wallet className="w-5 h-5 text-yellow-400" />
                            <span className="text-sm font-bold text-slate-200">Share wallet</span>
                          </button>

                          <button 
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Phone className="w-5 h-5 text-cyan-400" />
                            <span className="text-sm font-bold text-slate-200">Call</span>
                          </button>

                          {friends.some(f => f.sender === actionMenuUser.username || f.receiver === actionMenuUser.username) ? (
                            <button 
                              onClick={() => {
                                if (socket) {
                                  socket.emit("remove_friend", { username, targetUsername: actionMenuUser.username }, (res: any) => {
                                    if (res.success) {
                                      alert(`Removed ${actionMenuUser.username} from friends.`);
                                      socket.emit("get_friends", username, (res: any[]) => setFriends(res));
                                    }
                                  });
                                }
                                setIsActionMenuOpen(false);
                              }}
                              className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                            >
                              <UserMinus className="w-5 h-5 text-red-500" />
                              <span className="text-sm font-bold text-slate-200">Remove friend</span>
                            </button>
                          ) : (
                            <button 
                              onClick={() => {
                                if (socket) {
                                  socket.emit("send_friend_request", { sender: username, receiver: actionMenuUser.username }, (res: any) => {
                                    if (res.success) alert(`Friend request sent to ${actionMenuUser.username}!`);
                                    else alert(res.message);
                                  });
                                }
                                setIsActionMenuOpen(false);
                              }}
                              className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                            >
                              <UserPlus className="w-5 h-5 text-green-500" />
                              <span className="text-sm font-bold text-slate-200">Add friend</span>
                            </button>
                          )}

                          <button 
                            onClick={() => {
                              if (socket) {
                                socket.emit("send_gift", { sender: username, receiver: actionMenuUser.username, amount: 10, type: 'crystals' }, (res: any) => {
                                  if (res.success) alert(`Sent 10 crystals to ${actionMenuUser.username}!`);
                                  else alert(res.message);
                                });
                              }
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Gift className="w-5 h-5 text-white" />
                            <span className="text-sm font-bold text-slate-200">Send gift</span>
                          </button>

                          <button 
                            onClick={() => {
                              if (socket) {
                                socket.emit("ignore_user", { username, targetUsername: actionMenuUser.username }, (res: any) => {
                                  if (res.success) alert(`Ignoring ${actionMenuUser.username}.`);
                                  else alert(res.message);
                                });
                              }
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Ban className="w-5 h-5 text-red-500" />
                            <span className="text-sm font-bold text-slate-200">Ignore</span>
                          </button>
                        </>
                      )}

                      {actionMenuTab === 'Main' && (isStaff || isOwner) && (
                        <div className="space-y-1.5">
                          <button 
                            onClick={() => {
                              setStaffActionTarget(actionMenuUser.username);
                              setStaffModalType('warn');
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <AlertTriangle className="w-5 h-5 text-yellow-500" />
                            <span className="text-sm font-bold text-slate-200">Warn</span>
                          </button>

                          <button 
                            onClick={() => {
                              setStaffActionTarget(actionMenuUser.username);
                              setStaffModalType('mute');
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <MicOff className="w-5 h-5 text-red-500" />
                            <span className="text-sm font-bold text-slate-200">Mute</span>
                          </button>

                          <button 
                            onClick={() => {
                              setStaffActionTarget(actionMenuUser.username);
                              setStaffModalType('kick');
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Zap className="w-5 h-5 text-red-500" />
                            <span className="text-sm font-bold text-slate-200">Kick</span>
                          </button>

                          {/* Extra tools for higher ranks */}
                          {(isOwner || userRank === 'Captain') && (
                            <div className="pt-2 mt-2 border-t border-white/5 space-y-1.5">
                              <button 
                                onClick={() => {
                                  if (confirm(`Are you sure you want to BAN ${actionMenuUser.username}?`) && socket) {
                                    socket.emit("ban_user", { targetUsername: actionMenuUser.username, adminUsername: username });
                                  }
                                  setIsActionMenuOpen(false);
                                }}
                                className="w-full flex items-center gap-4 p-3 hover:bg-red-500/10 rounded-xl transition-all group"
                              >
                                <Ban className="w-5 h-5 text-red-600" />
                                <span className="text-sm font-bold text-red-500">Ban User</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {actionMenuTab === 'Room' && (isStaff || isOwner) && (
                        <div className="space-y-1.5">
                          <button 
                            onClick={() => {
                              setStaffActionTarget(actionMenuUser.username);
                              setIsStaffActionOpen(true);
                              setIsActionMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                          >
                            <Star className="w-5 h-5 text-white" />
                            <span className="text-sm font-bold text-slate-200">Change rank</span>
                          </button>

                          {(isOwner || userRank === 'Captain') && (
                            <button 
                              onClick={() => {
                                const newName = prompt("Enter new username:", actionMenuUser.username);
                                if (newName && socket) {
                                  socket.emit("change_username", { targetUsername: actionMenuUser.username, adminUsername: username, newUsername: newName });
                                }
                                setIsActionMenuOpen(false);
                              }}
                              className="w-full flex items-center gap-4 p-4 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl transition-all group"
                            >
                              <Edit2 className="w-5 h-5 text-white" />
                              <span className="text-sm font-bold text-slate-200">Change username</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* User Menu Modal */}
            <AnimatePresence>
              {isUserMenuOpen && (
                <div 
                  className="fixed inset-0 z-[120] flex items-start justify-end p-4 pt-14"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setUserMenuView('main');
                  }}
                >
                  <motion.div 
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-64 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden"
                  >
                    <AnimatePresence mode="wait">
                      {userMenuView === 'main' ? (
                        <motion.div
                          key="main"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2 }}
                        >
                          {/* User Header */}
                          <div className="p-4 border-b border-[#2a2a2a] flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-lg overflow-hidden border-2 flex items-center justify-center bg-[#2a2a2a] ${
                              gender === 'girl' ? 'border-pink-500' : gender === 'boy' ? 'border-blue-500' : 'border-slate-500'
                            }`}>
                              <img src={avatar} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                <Shield className="w-3 h-3" /> {userRank}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-white truncate">{username}</span>
                                <CheckCircle className="w-4 h-4 text-green-500 fill-green-500/20" />
                              </div>
                              <button 
                                onClick={() => {
                                  setIsUserMenuOpen(false);
                                  setIsEditProfileOpen(true);
                                }}
                                className="text-[10px] text-indigo-400 font-bold flex items-center gap-1 hover:text-indigo-300 transition-colors"
                              >
                                <Edit2 className="w-2.5 h-2.5" /> Edit profile
                              </button>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-400">
                                  <span>💎</span> {userCurrency.crystals}
                                </div>
                                <div className="flex items-center gap-0.5 text-[10px] font-bold text-red-400">
                                  <span>🔴</span> {userCurrency.rubies}
                                </div>
                                {isOwner && (
                                  <div className="flex items-center gap-0.5 text-[10px] font-bold text-amber-400">
                                    <span>🪙</span> {userCurrency.tokens}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Menu Items */}
                          <div className="p-2 space-y-0.5">
                            <button className="w-full flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl transition-colors group">
                              <div className="flex items-center gap-3">
                                <Settings className="w-4 h-4 text-indigo-400" />
                                <span className="text-sm font-medium text-slate-300 group-hover:text-white">Chat options</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-600" />
                            </button>
                            <button className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 rounded-xl transition-colors group">
                              <Layers className="w-4 h-4 text-emerald-400" />
                              <span className="text-sm font-medium text-slate-300 group-hover:text-white">Level info</span>
                            </button>
                            <button 
                              onClick={() => setIsWalletOpen(true)}
                              className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 rounded-xl transition-colors group"
                            >
                              <Wallet className="w-4 h-4 text-amber-400" />
                              <span className="text-sm font-medium text-slate-300 group-hover:text-white">Wallet</span>
                            </button>
                            
                            {isStaff && (
                              <button 
                                onClick={() => {
                                  const msg = prompt("Enter global notification message:");
                                  if (msg && socket) {
                                    socket.emit("send_global_notification", { adminUsername: username, message: msg });
                                  }
                                }}
                                className="w-full flex items-center gap-3 p-2.5 hover:bg-indigo-500/10 rounded-xl transition-colors group"
                              >
                                <Bell className="w-4 h-4 text-indigo-400" />
                                <span className="text-sm font-medium text-indigo-400">Global Notification</span>
                              </button>
                            )}
                            
                            <div className="h-px bg-[#2a2a2a] my-1 mx-2" />

                            {isStaff && (
                              <button 
                                onClick={() => setUserMenuView('roomOptions')}
                                className="w-full flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl transition-colors group"
                              >
                                <div className="flex items-center gap-3">
                                  <Settings className="w-4 h-4 text-indigo-400" />
                                  <span className="text-sm font-medium text-slate-300 group-hover:text-white">Room options</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-600" />
                              </button>
                            )}

                            <button className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 rounded-xl transition-colors group">
                              <Smartphone className="w-4 h-4 text-slate-400" />
                              <span className="text-sm font-medium text-slate-300 group-hover:text-white">Add to home screen</span>
                            </button>
                            
                            <button 
                              onClick={handleLogout}
                              className="w-full flex items-center gap-3 p-2.5 hover:bg-red-500/10 rounded-xl transition-colors group"
                            >
                              <LogOut className="w-4 h-4 text-red-400" />
                              <span className="text-sm font-medium text-red-400">Logout</span>
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="roomOptions"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          {/* Sub-menu Header */}
                          <div className="p-4 border-b border-[#2a2a2a] flex items-center gap-3 bg-white/5">
                            <button 
                              onClick={() => setUserMenuView('main')}
                              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                            >
                              <ChevronLeft className="w-5 h-5 text-white" />
                            </button>
                            <span className="font-bold text-white uppercase text-xs tracking-widest">Room options</span>
                          </div>

                          {/* Sub-menu Items */}
                          <div className="p-2 space-y-1">
                            <button className="w-full flex items-center gap-4 p-3.5 hover:bg-white/5 rounded-xl transition-all group">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                                <Settings className="w-4 h-4 text-indigo-400" />
                              </div>
                              <span className="text-sm font-bold text-slate-300 group-hover:text-white">Settings</span>
                            </button>
                            
                            <button className="w-full flex items-center gap-4 p-3.5 hover:bg-white/5 rounded-xl transition-all group">
                              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                                <Shield className="w-4 h-4 text-blue-400" />
                              </div>
                              <span className="text-sm font-bold text-slate-300 group-hover:text-white">Manage staff</span>
                            </button>
                            
                            <div className="h-px bg-[#2a2a2a] my-1 mx-2" />

                            <button className="w-full flex items-center gap-4 p-3.5 hover:bg-white/5 rounded-xl transition-all group">
                              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
                                <Zap className="w-4 h-4 text-cyan-400" />
                              </div>
                              <span className="text-sm font-bold text-slate-300 group-hover:text-white">Manage action</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
            {/* Edit Profile Modal */}
            <AnimatePresence>
              {isEditProfileOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="w-full max-w-sm bg-[#0f0f0f] rounded-3xl overflow-hidden shadow-2xl border border-white/5"
                  >
                    {/* Cover & Header */}
                    <div className="relative h-48">
                      <img 
                        src={viewingProfile?.cover_image || "https://picsum.photos/seed/anime/800/600"} 
                        alt="Cover" 
                        className="w-full h-full object-cover opacity-60"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#0f0f0f]" />
                      
                      {/* Top Stats */}
                      <div className="absolute top-4 left-4 flex flex-col gap-1">
                        <div className="flex gap-2">
                          <div className="bg-black/40 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1.5 border border-white/10">
                            <div className="w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-[10px]">⭐</div>
                            <span className="text-xs font-bold text-white">{viewingProfile?.stars || 0}</span>
                          </div>
                          <div className="bg-black/40 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1.5 border border-white/10">
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-[10px]">👍</div>
                            <span className="text-xs font-bold text-white">{viewingProfile?.likes || 0}</span>
                          </div>
                        </div>
                      </div>

                      {/* Top Actions */}
                      <div className="absolute top-4 right-4 flex gap-2">
                        <button onClick={() => setIsEditProfileOpen(false)} className="w-7 h-7 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 text-white hover:bg-white/10 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => coverFileInputRef.current?.click()}
                          className="w-7 h-7 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 text-white hover:bg-white/10 transition-colors"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                        <input 
                          type="file" 
                          ref={coverFileInputRef}
                          onChange={handleCoverFileChange}
                          accept="image/*"
                          className="hidden"
                        />
                        <button className="w-7 h-7 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 text-white hover:bg-white/10 transition-colors">
                          <Info className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Avatar Area */}
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
                        <div className={`relative w-24 h-24 rounded-full border-4 bg-[#1a1a1a] shadow-xl overflow-hidden ${
                          gender === 'girl' ? 'border-pink-500' : gender === 'boy' ? 'border-blue-500' : 'border-slate-500'
                        }`}>
                          <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                            <div className="flex gap-2">
                              <X className="w-5 h-5 text-white" />
                              <Camera className="w-5 h-5 text-white" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Profile Info */}
                    <div className="mt-14 text-center px-6 pb-4">
                      <div className="flex items-center justify-center gap-1.5 text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">
                        <Shield className="w-3.5 h-3.5" /> {userRank}
                      </div>
                      <h2 className="text-2xl font-black text-white tracking-tight mb-3">{username}</h2>
                      
                      <button className="bg-white/5 hover:bg-white/10 text-white px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 mx-auto transition-colors border border-white/5">
                        <Play className="w-3 h-3 fill-white" /> Add music
                      </button>
                    </div>

                      {/* Tabs */}
                    <div className="flex border-b border-white/5">
                      <button className="flex-1 py-3 text-sm font-bold text-white bg-indigo-600/20 border-b-2 border-indigo-500">Account</button>
                      {(isStaff || isOwner) && (
                        <button className="flex-1 py-3 text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors">More</button>
                      )}
                    </div>

                    {/* Options List */}
                    <div className="p-2 max-h-64 overflow-y-auto scrollbar-hide">
                      {[
                        { icon: <User className="w-4 h-4" />, label: "Edit info" },
                        { icon: <Heart className="w-4 h-4" />, label: "Edit relationship" },
                        { icon: <Edit2 className="w-4 h-4" />, label: "Edit username" },
                        { icon: <Info className="w-4 h-4" />, label: "Edit about me" },
                        { icon: <Heart className="w-4 h-4" />, label: "Edit mood" },
                        { icon: <Mail className="w-4 h-4" />, label: "Edit email" },
                        { icon: <Shield className="w-4 h-4" />, label: "Change password" },
                      ].map((opt, i) => (
                        <button key={i} className="w-full flex items-center gap-4 p-3 hover:bg-white/5 rounded-xl transition-colors group">
                          <div className="text-slate-500 group-hover:text-white transition-colors">
                            {opt.icon}
                          </div>
                          <span className="text-sm font-medium text-slate-300 group-hover:text-white">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
            {/* Rank Selection Modal */}
            <AnimatePresence>
              {isStaffActionOpen && staffActionTarget && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="w-full max-w-xs bg-[#1a1a1a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
                  >
                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                      <h3 className="text-sm font-black text-white uppercase tracking-widest">Change Rank: {staffActionTarget}</h3>
                      <button onClick={() => setIsStaffActionOpen(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                    </div>
                    <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
                      {isOwner && (
                        <>
                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 px-2">Staff Ranks</div>
                          {staffRanks.map(rank => (
                            <button 
                              key={rank}
                              onClick={() => {
                                promoteUser(staffActionTarget, rank);
                                setIsStaffActionOpen(false);
                              }}
                              className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all group"
                            >
                              <Shield className="w-4 h-4 text-indigo-400" />
                              <span className="text-sm font-bold text-slate-200">{rank}</span>
                            </button>
                          ))}
                          <div className="h-px bg-white/5 my-2" />
                        </>
                      )}
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 px-2">User Ranks</div>
                      {userRanks.map(rank => (
                        <button 
                          key={rank}
                          onClick={() => {
                            promoteUser(staffActionTarget, rank);
                            setIsStaffActionOpen(false);
                          }}
                          className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all group"
                        >
                          <Star className="w-4 h-4 text-amber-400" />
                          <span className="text-sm font-bold text-slate-200">{rank}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Global Shout Modal */}
            <AnimatePresence>
              {isShoutModalOpen && (
                <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsShoutModalOpen(false)}>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[320px] bg-[#1a1a1a] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                            <Rss className="w-4 h-4" />
                          </div>
                          <h3 className="text-lg font-black text-white uppercase tracking-tighter">Global Shout</h3>
                        </div>
                        <button onClick={() => setIsShoutModalOpen(false)} className="text-slate-500 hover:text-white">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                        Send a message that everyone in every room will see! 
                        <span className="block mt-1 text-amber-400 font-bold">Cost: 50 Gold 🪙</span>
                      </p>

                      <form onSubmit={handleSendShout} className="space-y-4">
                        <textarea 
                          value={shoutInput}
                          onChange={(e) => setShoutInput(e.target.value)}
                          placeholder="What's on your mind?"
                          maxLength={100}
                          className="w-full h-24 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        />
                        <button 
                          type="submit"
                          disabled={!shoutInput.trim() || userCurrency.crystals < 50}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black rounded-2xl transition-all shadow-lg shadow-indigo-600/20"
                        >
                          Send Shout!
                        </button>
                      </form>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Wallet Modal */}
            <AnimatePresence>
              {isWalletOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsWalletOpen(false)}>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[280px] bg-[#1a1a1a] rounded-2xl overflow-hidden shadow-2xl border border-white/10 p-6"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white">Wallet</h3>
                      <button onClick={() => setIsWalletOpen(false)} className="text-slate-500 hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Ruby</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center border border-pink-500/30">
                            <span className="text-xl">💎</span>
                          </div>
                          <span className="text-2xl font-black text-white">{userCurrency.rubies}</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Gold</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
                            <span className="text-xl">🪙</span>
                          </div>
                          <span className="text-2xl font-black text-white">{userCurrency.crystals}</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Tokens</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
                            <span className="text-xl">🎟️</span>
                          </div>
                          <span className="text-2xl font-black text-white">{userCurrency.tokens}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Inbox Modal */}
            <AnimatePresence>
              {isInboxOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="w-full max-w-2xl h-[600px] bg-[#1a1a1a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex"
                  >
                    {/* Sidebar - Users List */}
                    <div className="w-64 border-r border-white/5 flex flex-col bg-[#151515]">
                      <div className="p-4 border-b border-white/5 flex items-center justify-between">
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Messages</h3>
                        <button onClick={() => setIsInboxOpen(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                      </div>
                      <div className="flex-1 overflow-y-auto scrollbar-hide p-2 space-y-1">
                        {onlineUsers.filter(u => u.username !== username).map(user => (
                          <button 
                            onClick={() => {
                              if (isERank) {
                                alert("E Rank cannot private message anyone.");
                                return;
                              }
                              if (userRank === 'D Rank' && staffRanks.includes(user.rank)) {
                                alert("D Rank can only private message users, not staff.");
                                return;
                              }
                              setSelectedPrivateUser(user.username);
                              socket?.emit("get_private_messages", { user1: username, user2: user.username }, (msgs: any[]) => {
                                setPrivateMessages(msgs);
                              });
                            }}
                            className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all ${
                              selectedPrivateUser === user.username ? 'bg-indigo-600/20 border border-indigo-500/30' : 'hover:bg-white/5 border border-transparent'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-[#2a2a2a]">
                              {user.avatar && user.avatar.length > 2 ? (
                                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs">{user.avatar || '👤'}</div>
                              )}
                            </div>
                            <div className="text-left">
                              <div className="text-xs font-bold text-white">{user.username}</div>
                              <div className="text-[10px] text-slate-500 truncate w-32">Click to chat</div>
                            </div>
                          </button>
                        ))}
                        {onlineUsers.filter(u => u.username !== username).length === 0 && (
                          <div className="p-4 text-center text-slate-600 text-[10px] italic">No users online to chat with.</div>
                        )}
                      </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col bg-[#1a1a1a]">
                      {selectedPrivateUser ? (
                        <>
                          <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-[#252525]/30">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                              {selectedPrivateUser[0].toUpperCase()}
                            </div>
                            <div className="text-sm font-bold text-white">{selectedPrivateUser}</div>
                          </div>
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                            {privateMessages.map((msg, i) => (
                              <div key={i} className={`flex ${msg.sender === username ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                                  msg.sender === username ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-[#2a2a2a] text-slate-200 rounded-tl-none'
                                }`}>
                                  {msg.text}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="p-4 border-t border-white/5">
                            <form 
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (isERank) {
                                  alert("E Rank cannot private message anyone.");
                                  return;
                                }
                                if (!privateMessageInput.trim() || !socket || !selectedPrivateUser) return;
                                const msg = { sender: username, receiver: selectedPrivateUser, text: privateMessageInput };
                                socket.emit("send_private_message", msg);
                                setPrivateMessages(prev => [...prev, { ...msg, timestamp: new Date().toISOString() }]);
                                setPrivateMessageInput("");
                              }}
                              className="flex gap-2"
                            >
                              <input 
                                type="text"
                                value={privateMessageInput}
                                onChange={(e) => setPrivateMessageInput(e.target.value)}
                                placeholder="Type a private message..."
                                className="flex-1 bg-[#2a2a2a] border border-white/5 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                              />
                              <button className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors">
                                <Send className="w-4 h-4" />
                              </button>
                            </form>
                          </div>
                        </>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
                          <Mail className="w-12 h-12 opacity-20" />
                          <div className="text-sm font-medium">Select a user to start chatting</div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
      {/* Friend Requests Modal */}
      <AnimatePresence>
        {isFriendRequestOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-indigo-600/20 to-purple-600/20">
                <h3 className="text-xl font-black text-white uppercase tracking-tighter">Friend Requests</h3>
                <button onClick={() => setIsFriendRequestOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-6 max-h-[400px] overflow-y-auto space-y-4">
                {friendRequests.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 italic text-sm">No pending requests.</div>
                ) : (
                  friendRequests.map((req, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">
                          {req.sender[0].toUpperCase()}
                        </div>
                        <span className="font-bold text-white">{req.sender}</span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            socket?.emit("accept_friend_request", { sender: req.sender, receiver: username });
                            setFriendRequests(prev => prev.filter(r => r.sender !== req.sender));
                            socket?.emit("get_friends", username, (res: any[]) => setFriends(res));
                          }}
                          className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded-xl transition-colors"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => {
                            socket?.emit("decline_friend_request", { sender: req.sender, receiver: username });
                            setFriendRequests(prev => prev.filter(r => r.sender !== req.sender));
                          }}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-xl transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Staff Action Modal (Warn, Kick, Mute) */}
      <AnimatePresence>
        {staffModalType && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className={`p-6 border-b border-white/5 flex items-center justify-between ${
                staffModalType === 'warn' ? 'bg-yellow-600/20' : staffModalType === 'kick' ? 'bg-orange-600/20' : 'bg-red-600/20'
              }`}>
                <h3 className="text-xl font-black text-white uppercase tracking-tighter">
                  {staffModalType === 'warn' ? 'Warn User' : staffModalType === 'kick' ? 'Kick User' : 'Mute User'}
                </h3>
                <button onClick={() => setStaffModalType(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-bold text-white">
                    {staffActionTarget?.[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target User</p>
                    <p className="text-lg font-bold text-white">{staffActionTarget}</p>
                  </div>
                </div>

                {(staffModalType === 'kick' || staffModalType === 'mute') && (
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Duration</label>
                    <select 
                      value={staffModalDuration}
                      onChange={(e) => setStaffModalDuration(parseInt(e.target.value))}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                    >
                      <optgroup label="Minutes">
                        <option value={2}>2 Minutes</option>
                        <option value={5}>5 Minutes</option>
                        <option value={10}>10 Minutes</option>
                        <option value={15}>15 Minutes</option>
                        <option value={30}>30 Minutes</option>
                      </optgroup>
                      <optgroup label="Hours">
                        <option value={60}>1 Hour</option>
                        <option value={120}>2 Hours</option>
                        <option value={180}>3 Hours</option>
                        <option value={360}>6 Hours</option>
                      </optgroup>
                      <optgroup label="Days">
                        <option value={1440}>1 Day</option>
                        <option value={2880}>2 Days</option>
                        <option value={4320}>3 Days</option>
                        <option value={5760}>4 Days</option>
                        <option value={7200}>5 Days</option>
                        <option value={8640}>6 Days</option>
                        <option value={10080}>7 Days</option>
                        <option value={43200}>30 Days</option>
                        <option value={86400}>60 Days</option>
                        <option value={259200}>180 Days</option>
                      </optgroup>
                      <optgroup label="Year">
                        <option value={525600}>1 Year</option>
                      </optgroup>
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Reason</label>
                  <textarea 
                    value={staffModalReason}
                    onChange={(e) => setStaffModalReason(e.target.value)}
                    placeholder="Type the reason here..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all outline-none min-h-[120px] resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      if (!staffActionTarget) return;
                      if (staffModalType === 'warn') {
                        socket?.emit("warn_user", { targetUsername: staffActionTarget, reason: staffModalReason, adminUsername: username });
                      } else if (staffModalType === 'kick') {
                        socket?.emit("kick_user", { targetUsername: staffActionTarget, reason: staffModalReason, duration: staffModalDuration, adminUsername: username });
                      } else if (staffModalType === 'mute') {
                        socket?.emit("mute_user", { targetUsername: staffActionTarget, reason: staffModalReason, duration: staffModalDuration, adminUsername: username });
                      }
                      setStaffModalType(null);
                      setStaffModalReason("");
                      setStaffModalDuration(5);
                    }}
                    className={`flex-1 py-4 font-black rounded-full transition-all uppercase tracking-widest text-xs shadow-xl ${
                      staffModalType === 'warn' ? 'bg-yellow-600 hover:bg-yellow-500' : staffModalType === 'kick' ? 'bg-orange-600 hover:bg-orange-500' : 'bg-red-600 hover:bg-red-500'
                    }`}
                  >
                    Confirm {staffModalType}
                  </button>
                  <button 
                    onClick={() => setStaffModalType(null)}
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-full transition-all border border-white/10 uppercase tracking-widest text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Post Modal */}
      <AnimatePresence>
        {isAddPostOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[24px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-white/5">
                <h3 className="text-lg font-bold text-white">Create a new post</h3>
                <button onClick={() => setIsAddPostOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="bg-[#252525] rounded-2xl p-4 border border-white/5">
                  <textarea 
                    value={postInput}
                    onChange={(e) => setPostInput(e.target.value)}
                    placeholder="Type here..."
                    className="w-full h-32 bg-transparent text-white placeholder-slate-600 focus:outline-none resize-none text-sm"
                  />
                  
                  {postMedia && (
                    <div className="relative mt-2 rounded-xl overflow-hidden border border-white/10 bg-black/20">
                      <img src={postMedia} alt="Preview" className="w-full h-auto max-h-[200px] object-contain" />
                      <button 
                        onClick={() => setPostMedia(null)}
                        className="absolute top-2 right-2 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4">
                    <button className="p-2 text-slate-500 hover:text-white transition-colors">
                      <Settings className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-slate-500 hover:text-white transition-colors">
                        <Smile className="w-5 h-5" />
                      </button>
                      <input 
                        type="file" 
                        ref={postMediaInputRef}
                        onChange={(e) => {
                          if (isEorDRank) {
                            alert("E and D ranks cannot upload media.");
                            return;
                          }
                          handlePostMediaUpload(e);
                        }}
                        accept="image/*,video/*"
                        className="hidden"
                      />
                      <button 
                        onClick={() => {
                          if (isEorDRank) {
                            alert("E and D ranks cannot upload media.");
                            return;
                          }
                          postMediaInputRef.current?.click();
                        }}
                        className="p-2 text-slate-500 hover:text-white transition-colors"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => {
                          if (isEorDRank) {
                            alert("E and D ranks cannot post on friends wall.");
                            return;
                          }
                          handleAddPost();
                        }}
                        disabled={!postInput.trim() && !postMedia}
                        className="p-2 text-slate-500 hover:text-indigo-400 disabled:opacity-30 transition-colors"
                      >
                        <Send className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add News Modal */}
      <AnimatePresence>
        {isAddNewsOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[24px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-white/5">
                <h3 className="text-lg font-bold text-white">Create a new post</h3>
                <button onClick={() => setIsAddNewsOpen(false)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="bg-[#252525] rounded-2xl p-4 border border-white/5">
                  <textarea 
                    value={newsInput}
                    onChange={(e) => setNewsInput(e.target.value)}
                    placeholder="Type here..."
                    className="w-full h-32 bg-transparent text-white placeholder-slate-600 focus:outline-none resize-none text-sm"
                  />
                  
                  {newsMedia && (
                    <div className="relative mt-2 rounded-xl overflow-hidden border border-white/10 bg-black/20">
                      <img src={newsMedia} alt="Preview" className="w-full h-auto max-h-[200px] object-contain" />
                      <button 
                        onClick={() => setNewsMedia(null)}
                        className="absolute top-2 right-2 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4">
                    <button className="p-2 text-slate-500 hover:text-white transition-colors">
                      <Settings className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-slate-500 hover:text-white transition-colors">
                        <Smile className="w-5 h-5" />
                      </button>
                      <input 
                        type="file" 
                        ref={newsMediaInputRef}
                        onChange={handleNewsMediaUpload}
                        accept="image/*,video/*"
                        className="hidden"
                      />
                      <button 
                        onClick={() => newsMediaInputRef.current?.click()}
                        className="p-2 text-slate-500 hover:text-white transition-colors"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={handleAddNews}
                        disabled={!newsInput.trim() && !newsMedia}
                        className="p-2 text-slate-500 hover:text-indigo-400 disabled:opacity-30 transition-colors"
                      >
                        <Send className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Warning Modal */}
      <AnimatePresence>
        {isMemoryMatchOpen && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              <MemoryMatch />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMinesweeperOpen && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              <Minesweeper />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isWarningOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 40 }}
              className="w-full max-w-md bg-red-600 rounded-[40px] overflow-hidden shadow-2xl border-4 border-white/20"
            >
              <div className="p-10 text-center space-y-8">
                <div className="space-y-4">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <AlertTriangle className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic">WARNING!</h2>
                  <p className="text-white/80 font-bold text-sm uppercase tracking-widest">Issued by Staff: {warningAdmin}</p>
                </div>

                <div className="bg-black/20 p-8 rounded-[32px] border border-white/10">
                  <p className="text-xl font-black text-white leading-tight italic">"{warningReason}"</p>
                </div>

                <div className="space-y-4">
                  <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.2em]">Please read and acknowledge this warning to continue</p>
                  <button 
                    onClick={() => setIsWarningOpen(false)}
                    className="w-full py-6 bg-white text-red-600 font-black rounded-3xl uppercase tracking-widest text-lg hover:bg-red-50 transition-all shadow-xl active:scale-95"
                  >
                    I Understand & Confirm
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rematch Offer Modal */}
      <AnimatePresence>
        {isRematchOffered && rematchData && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto">
                  <Gamepad className="w-8 h-8 text-indigo-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white uppercase tracking-tighter italic">REMATCH OFFER!</h3>
                  <p className="text-slate-400 font-bold">
                    <span className="text-white">{rematchData.from}</span> wants a rematch in <span className="text-indigo-400 uppercase">{rematchData.gameType}</span>!
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleRematchAccept}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest transition-all"
                  >
                    Accept Rematch
                  </button>
                  <button 
                    onClick={() => {
                      setIsRematchOffered(false);
                      setRematchData(null);
                    }}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl uppercase tracking-widest transition-all"
                  >
                    Decline
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-red-600/10">
                <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Flag className="w-5 h-5" /> Reports
                </h3>
                <button onClick={() => setIsReportModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 max-h-[60vh] overflow-y-auto scrollbar-hide">
                {reportView === 'list' ? (
                  <div className="space-y-4">
                    {reports.length === 0 ? (
                      <div className="text-center py-12">
                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4 opacity-20" />
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No pending reports</p>
                      </div>
                    ) : (
                      reports.map((report) => (
                        <button 
                          key={report.id}
                          onClick={() => {
                            setSelectedReport(report);
                            setReportView('detail');
                          }}
                          className="w-full text-left p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-black text-white uppercase">{report.reporter_username}</span>
                            <span className="text-[10px] text-slate-500">{new Date(report.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-xs text-slate-400 font-medium line-clamp-2">
                            Reported a {report.type === 'message' ? 'chat post' : 'profile'}: {report.reason}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                ) : (
                  selectedReport && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Reporter</div>
                          <div className="text-sm font-bold text-white">{selectedReport.reporter_username}</div>
                        </div>
                        
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Reported Content</div>
                          <div className="text-sm font-bold text-white mb-1">
                            {selectedReport.type === 'message' ? (
                              <div className="italic text-slate-300">"{selectedReport.reported_content}"</div>
                            ) : (
                              <div className="text-indigo-400">Profile: @{selectedReport.target_username}</div>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">by @{selectedReport.target_username || selectedReport.reported_username}</div>
                        </div>

                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Reason</div>
                          <div className="text-sm font-medium text-slate-200">{selectedReport.reason}</div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button 
                          onClick={() => {
                            const targetUser = selectedReport.target_username || selectedReport.reported_username;
                            socket?.emit("report_action", { reportId: selectedReport.id, action: 'dismantle', adminUsername: username });
                            setIsReportModalOpen(false);
                            setActionMenuUser({ username: targetUser, avatar: null });
                            setActionMenuTab('Main');
                            setIsActionMenuOpen(true);
                          }}
                          className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl transition-all shadow-lg shadow-red-500/20 uppercase tracking-widest text-xs"
                        >
                          Dismantle
                        </button>
                        <button 
                          onClick={() => {
                            socket?.emit("report_action", { reportId: selectedReport.id, action: 'ignore', adminUsername: username });
                            setReportView('list');
                          }}
                          className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white font-black rounded-2xl transition-all shadow-lg shadow-green-500/20 uppercase tracking-widest text-xs"
                        >
                          Ignore
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => setReportView('list')}
                        className="w-full py-3 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest"
                      >
                        Back to list
                      </button>
                    </div>
                  )
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isBuyRankOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-indigo-600/10">
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Buy Ranks</h3>
                <button onClick={() => setIsBuyRankOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {!rankToConfirm ? (
                  <>
                    <div className="text-center space-y-2">
                      <h4 className="text-xl font-black text-white uppercase tracking-tighter">WHICH RANK WOULD YOU LIKE TO BUY TODAY 🤔</h4>
                      <p className="text-[10px] text-red-500 font-black uppercase tracking-widest animate-pulse">
                        🚨🚨🚨 CHOOSING A RANK BEYOND YOUR FUNDS WILL RESULT IN A PENALTY 🚨🚨🚨
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { rank: 'D Rank', price: 5000 },
                        { rank: 'C Rank', price: 10000 },
                        { rank: 'B Rank', price: 35000 },
                        { rank: 'A Rank', price: 75000 },
                        { rank: 'S Rank', price: 300000 },
                        { rank: 'X Rank', price: 1000000 },
                      ].map((item) => (
                        <button 
                          key={item.rank}
                          onClick={() => setRankToConfirm(item)}
                          className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                              {RANK_ICONS[item.rank]}
                            </div>
                            <span className="font-bold text-white">{item.rank}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-indigo-400">{item.price.toLocaleString()}</span>
                            <Diamond className="w-4 h-4 text-indigo-400" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center space-y-8 py-4">
                    <div className="space-y-4">
                      <h4 className="text-2xl font-black text-white leading-tight">
                        😤🚨🙈ARE YOU SURE YOU WANT TO PURCHASE THIS RANK🙈 🚨😤
                      </h4>
                      <div className="flex items-center justify-center gap-4 p-6 bg-white/5 rounded-[32px] border border-white/10">
                        <div className="text-4xl">{RANK_ICONS[rankToConfirm.rank]}</div>
                        <div className="text-left">
                          <p className="text-xl font-black text-white uppercase tracking-tight">{rankToConfirm.rank}</p>
                          <p className="text-indigo-400 font-black flex items-center gap-1">
                            {rankToConfirm.price.toLocaleString()} <Diamond className="w-4 h-4" />
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <button 
                        onClick={() => {
                          socket?.emit("buy_rank", { username, rankToBuy: rankToConfirm.rank }, (res: any) => {
                            if (res.success) {
                              alert(`Congratulations! You are now ${res.rank}`);
                              setIsBuyRankOpen(false);
                              setRankToConfirm(null);
                            } else {
                              alert(res.message);
                              setRankToConfirm(null);
                            }
                          });
                        }}
                        className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest text-base transition-all shadow-lg shadow-indigo-500/20"
                      >
                        Confirmed
                      </button>
                      <button 
                        onClick={() => setRankToConfirm(null)}
                        className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl uppercase tracking-widest text-sm transition-all border border-white/5"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isShareWalletOpen && actionMenuUser && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-yellow-600/10">
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Share Wallet</h3>
                <button onClick={() => setIsShareWalletOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {shareWalletStep === 1 ? (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-400 text-center">Choose the currency you want to share with <span className="text-white font-bold">{actionMenuUser.username}</span></p>
                    <div className="grid grid-cols-1 gap-3">
                      <button 
                        onClick={() => setShareWalletCurrency('crystals')}
                        className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${shareWalletCurrency === 'crystals' ? 'bg-indigo-600/20 border-indigo-500' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                      >
                        <span className="font-bold text-white">Gold / Crystals</span>
                        <Diamond className="w-5 h-5 text-indigo-400" />
                      </button>
                      <button 
                        onClick={() => setShareWalletCurrency('rubies')}
                        className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${shareWalletCurrency === 'rubies' ? 'bg-pink-600/20 border-pink-500' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                      >
                        <span className="font-bold text-white">Rubies</span>
                        <Heart className="w-5 h-5 text-pink-400" />
                      </button>
                      {isOwner && (
                        <button 
                          onClick={() => setShareWalletCurrency('tokens')}
                          className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${shareWalletCurrency === 'tokens' ? 'bg-yellow-600/20 border-yellow-500' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                        >
                          <span className="font-bold text-white">Tokens</span>
                          <Star className="w-5 h-5 text-yellow-400" />
                        </button>
                      )}
                    </div>
                    <button 
                      onClick={() => setShareWalletStep(2)}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest text-sm transition-all shadow-lg"
                    >
                      Proceed
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-400 text-center">Enter the amount of <span className="text-white font-bold">{shareWalletCurrency}</span> to send</p>
                    <div className="space-y-2">
                      <input 
                        type="number" 
                        value={shareWalletAmount}
                        onChange={(e) => setShareWalletAmount(parseInt(e.target.value) || 0)}
                        min={300}
                        max={30000}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white text-center text-2xl font-black outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold px-1">
                        <span>Min: 300</span>
                        <span>Max: 30,000</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setShareWalletStep(1)}
                        className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all border border-white/10"
                      >
                        Back
                      </button>
                      <button 
                        onClick={() => {
                          socket?.emit("share_wallet", { sender: username, receiver: actionMenuUser.username, amount: shareWalletAmount, type: shareWalletCurrency }, (res: any) => {
                            if (res.success) {
                              alert(`Successfully sent ${shareWalletAmount} ${shareWalletCurrency} to ${actionMenuUser.username}`);
                              setIsShareWalletOpen(false);
                            } else {
                              alert(res.message);
                            }
                          });
                        }}
                        className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all shadow-lg"
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showRanks && (
          <div 
            className="fixed inset-0 z-[300] flex items-center justify-start p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowRanks(false)}
          >
            <motion.div 
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-16 w-full max-w-[280px] bg-[#1a1a1a] rounded-[24px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-6 border-b border-white/5">
                <h3 className="text-base font-bold text-white tracking-tight">Leaderboards</h3>
              </div>
              <div className="p-4 space-y-1">
                {[
                  { id: 'xp', label: 'Top XP', icon: <span className="text-[10px] font-black">XP</span>, color: 'bg-[#58a6ff]' },
                  { id: 'level', label: 'Top level', icon: <Star className="w-4 h-4 fill-white" />, color: 'bg-[#f1c40f]' },
                  { id: 'gold', label: 'Top gold', icon: <Coins className="w-4 h-4" />, color: 'bg-[#f39c12]' },
                  { id: 'gifts', label: 'Top gifts', icon: <Gift className="w-4 h-4" />, color: 'bg-[#ff69b4]' },
                  { id: 'likes', label: 'Top likes', icon: <ThumbsUp className="w-4 h-4" />, color: 'bg-[#2ecc71]' },
                  { id: 'quiz', label: 'Quiz scores', icon: <HelpCircle className="w-4 h-4" />, color: 'bg-[#3498db]' },
                ].map((item) => (
                  <button 
                    key={item.id}
                    className="w-full flex items-center gap-4 p-3 hover:bg-white/5 rounded-xl transition-all group"
                  >
                    <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center text-white shadow-lg`}>
                      {item.icon}
                    </div>
                    <span className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGames && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-indigo-600/10">
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Games 🎲</h3>
                <button onClick={() => setShowGames(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <button 
                  onClick={() => {
                    socket?.emit("start_tictactoe", { username, room: currentRoom });
                    setShowGames(false);
                  }}
                  className="w-full flex items-center justify-between p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      ❌
                    </div>
                    <div className="text-left">
                      <p className="font-black text-white uppercase tracking-tight">Tic Tac Toe</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Win 300 crystals</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                </button>

                <button 
                  onClick={() => {
                    socket?.emit("start_rps", { username, room: currentRoom });
                    setShowGames(false);
                  }}
                  className="w-full flex items-center justify-between p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      ✊
                    </div>
                    <div className="text-left">
                      <p className="font-black text-white uppercase tracking-tight">Rock Paper Scissors</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Win 300 crystals</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                </button>

                <button 
                  onClick={() => {
                    socket?.emit("start_connect4", { username, room: currentRoom });
                    setShowGames(false);
                  }}
                  className="w-full flex items-center justify-between p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      🔵
                    </div>
                    <div className="text-left">
                      <p className="font-black text-white uppercase tracking-tight">Connect Four</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Win 300 crystals</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                </button>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4">Single Player (Hard Mode)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => {
                        setIsMemoryMatchOpen(true);
                        setShowGames(false);
                      }}
                      className="flex flex-col items-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        🧠
                      </div>
                      <div className="text-center">
                        <p className="font-black text-white uppercase tracking-tight text-[10px]">Memory</p>
                        <p className="text-[8px] text-indigo-400 font-bold uppercase tracking-widest">500 Crystals</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        setIsMinesweeperOpen(true);
                        setShowGames(false);
                      }}
                      className="flex flex-col items-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        💣
                      </div>
                      <div className="text-center">
                        <p className="font-black text-white uppercase tracking-tight text-[10px]">Mines</p>
                        <p className="text-[8px] text-red-400 font-bold uppercase tracking-widest">500 Crystals</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTicTacToeOpen && ticTacToeGame && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-sm bg-[#1a1a1a] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-8 text-center space-y-6">
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Tic Tac Toe</h3>
                  <div className="flex items-center justify-center gap-4">
                    <div className={`p-3 rounded-2xl border ${ticTacToeGame.turn === ticTacToeGame.players[0] ? 'bg-indigo-600/20 border-indigo-500' : 'bg-white/5 border-transparent'}`}>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Player X</p>
                      <p className="text-sm font-bold text-white">{ticTacToeGame.players[0]}</p>
                    </div>
                    <div className="text-slate-600 font-black">VS</div>
                    <div className={`p-3 rounded-2xl border ${ticTacToeGame.turn === ticTacToeGame.players[1] ? 'bg-indigo-600/20 border-indigo-500' : 'bg-white/5 border-transparent'}`}>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Player O</p>
                      <p className="text-sm font-bold text-white">{ticTacToeGame.players[1] || 'Waiting...'}</p>
                    </div>
                  </div>
                </div>

                {ticTacToeGame.status === 'playing' ? (
                  <div className="grid grid-cols-3 gap-3 aspect-square max-w-[280px] mx-auto">
                    {ticTacToeGame.board.map((cell: string | null, i: number) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (ticTacToeGame.turn === username && !cell) {
                            socket?.emit("make_move_tictactoe", { gameId: ticTacToeGame.id, index: i, username });
                          }
                        }}
                        disabled={ticTacToeGame.turn !== username || !!cell}
                        className={`aspect-square rounded-2xl flex items-center justify-center text-3xl font-black transition-all ${
                          cell === 'X' ? 'text-indigo-400 bg-indigo-500/10' :
                          cell === 'O' ? 'text-pink-400 bg-pink-500/10' :
                          'bg-white/5 hover:bg-white/10'
                        } ${ticTacToeGame.turn === username && !cell ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {cell}
                      </button>
                    ))}
                  </div>
                ) : ticTacToeGame.status === 'waiting' ? (
                  <div className="py-12 space-y-4">
                    <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400 font-bold animate-pulse">Waiting for opponent...</p>
                  </div>
                ) : (
                  <div className="py-8 space-y-6">
                    <div className="text-4xl">🏆</div>
                    <div className="space-y-2">
                      <h4 className="text-3xl font-black text-white uppercase tracking-tighter">
                        {ticTacToeGame.winner === username ? 'YOU WON!' : 
                         ticTacToeGame.winner ? `${ticTacToeGame.winner} WON!` : 'DRAW!'}
                      </h4>
                      <p className="text-indigo-400 font-black uppercase tracking-widest text-xs">
                        {ticTacToeGame.winner === username ? '+300 Crystals' : 
                         ticTacToeGame.winner ? '-100 Crystals' : 'No crystals changed'}
                      </p>
                    </div>
                  </div>
                )}

                {ticTacToeGame.status === 'playing' && (
                  <div className="flex flex-col gap-3">
                    <div className="text-xs font-black uppercase tracking-widest text-slate-500">
                      {ticTacToeGame.turn === username ? "It's your turn!" : `Waiting for ${ticTacToeGame.turn}...`}
                    </div>
                    <button 
                      onClick={() => handleResign(ticTacToeGame.id, 'tictactoe')}
                      className="py-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all"
                    >
                      Resign Game
                    </button>
                  </div>
                )}

                {(ticTacToeGame.status === 'ended' || ticTacToeGame.status === 'resigned') && (
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => {
                        const opponent = ticTacToeGame.players.find((p: string) => p !== username);
                        if (opponent) handlePlayAgainRequest(opponent, 'tictactoe');
                      }}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Play Again
                    </button>
                    <button 
                      onClick={() => {
                        setIsTicTacToeOpen(false);
                        setTicTacToeGame(null);
                      }}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
        {isRPSOpen && rpsGame && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-sm bg-[#1a1a1a] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-8 text-center space-y-8">
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Rock Paper Scissors</h3>
                  <div className="flex items-center justify-center gap-4">
                    <div className="p-3 rounded-2xl bg-white/5 border border-transparent">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Player 1</p>
                      <p className="text-sm font-bold text-white">{rpsGame.players[0]}</p>
                      {rpsGame.moves[rpsGame.players[0]] && <span className="text-xs text-indigo-400 font-bold">Ready</span>}
                    </div>
                    <div className="text-slate-600 font-black">VS</div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-transparent">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Player 2</p>
                      <p className="text-sm font-bold text-white">{rpsGame.players[1] || 'Waiting...'}</p>
                      {rpsGame.moves[rpsGame.players[1]] && <span className="text-xs text-indigo-400 font-bold">Ready</span>}
                    </div>
                  </div>
                </div>

                {rpsGame.status === 'playing' ? (
                  <div className="space-y-6">
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Choose your move</p>
                    <div className="flex justify-center gap-4">
                      {[
                        { id: 'rock', icon: '✊' },
                        { id: 'paper', icon: '✋' },
                        { id: 'scissors', icon: '✌️' }
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => socket?.emit("make_move_rps", { gameId: rpsGame.id, move: m.id, username })}
                          disabled={!!rpsGame.moves[username]}
                          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all ${
                            rpsGame.moves[username] === m.id ? 'bg-indigo-600 scale-110 shadow-lg shadow-indigo-500/20' : 
                            rpsGame.moves[username] ? 'bg-white/5 opacity-50' : 'bg-white/5 hover:bg-white/10 hover:scale-105'
                          }`}
                        >
                          {m.icon}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : rpsGame.status === 'waiting' ? (
                  <div className="py-12 space-y-4">
                    <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400 font-bold animate-pulse">Waiting for opponent...</p>
                  </div>
                ) : (
                  <div className="py-4 space-y-6">
                    <div className="flex justify-center gap-8 text-4xl">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase">{rpsGame.players[0]}</span>
                        <span>{rpsGame.moves[rpsGame.players[0]] === 'rock' ? '✊' : rpsGame.moves[rpsGame.players[0]] === 'paper' ? '✋' : '✌️'}</span>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase">{rpsGame.players[1]}</span>
                        <span>{rpsGame.moves[rpsGame.players[1]] === 'rock' ? '✊' : rpsGame.moves[rpsGame.players[1]] === 'paper' ? '✋' : '✌️'}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-3xl font-black text-white uppercase tracking-tighter">
                        {rpsGame.winner === username ? 'YOU WON!' : 
                         rpsGame.winner ? `${rpsGame.winner} WON!` : 'DRAW!'}
                      </h4>
                      <p className="text-pink-400 font-black uppercase tracking-widest text-xs">
                        {rpsGame.winner === username ? '+300 Crystals' : 
                         rpsGame.winner ? '-100 Crystals' : 'No crystals changed'}
                      </p>
                    </div>
                  </div>
                )}

                {rpsGame.status === 'playing' && (
                  <button 
                    onClick={() => handleResign(rpsGame.id, 'rps')}
                    className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all"
                  >
                    Resign Game
                  </button>
                )}

                {(rpsGame.status === 'ended' || rpsGame.status === 'resigned') && (
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => {
                        const opponent = rpsGame.players.find((p: string) => p !== username);
                        if (opponent) handlePlayAgainRequest(opponent, 'rps');
                      }}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Play Again
                    </button>
                    <button 
                      onClick={() => {
                        setIsRPSOpen(false);
                        setRPSGame(null);
                      }}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {isConnect4Open && connect4Game && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#1a1a1a] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-8 text-center space-y-6">
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Connect Four</h3>
                  <div className="flex items-center justify-center gap-4">
                    <div className={`p-3 rounded-2xl border ${connect4Game.turn === connect4Game.players[0] ? 'bg-red-600/20 border-red-500' : 'bg-white/5 border-transparent'}`}>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Red</p>
                      <p className="text-sm font-bold text-white">{connect4Game.players[0]}</p>
                    </div>
                    <div className="text-slate-600 font-black">VS</div>
                    <div className={`p-3 rounded-2xl border ${connect4Game.turn === connect4Game.players[1] ? 'bg-yellow-600/20 border-yellow-500' : 'bg-white/5 border-transparent'}`}>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Yellow</p>
                      <p className="text-sm font-bold text-white">{connect4Game.players[1] || 'Waiting...'}</p>
                    </div>
                  </div>
                </div>

                {connect4Game.status === 'playing' ? (
                  <div className="bg-blue-700 p-3 rounded-2xl shadow-inner inline-block mx-auto">
                    <div className="grid grid-cols-7 gap-2">
                      {Array(7).fill(null).map((_, col) => (
                        <button
                          key={col}
                          onClick={() => socket?.emit("make_move_connect4", { gameId: connect4Game.id, col, username })}
                          disabled={connect4Game.turn !== username}
                          className="w-full h-8 bg-blue-800/50 rounded-lg hover:bg-white/20 transition-colors flex items-center justify-center"
                        >
                          <ChevronDown className="w-4 h-4 text-white/50" />
                        </button>
                      ))}
                      {connect4Game.board.map((row: any[], r: number) => (
                        row.map((cell: string | null, c: number) => (
                          <div 
                            key={`${r}-${c}`}
                            className={`w-10 h-10 rounded-full shadow-inner transition-all duration-500 ${
                              cell === 'R' ? 'bg-red-500 shadow-red-900' :
                              cell === 'Y' ? 'bg-yellow-400 shadow-yellow-700' :
                              'bg-[#1a1a1a] shadow-black'
                            }`}
                          />
                        ))
                      ))}
                    </div>
                  </div>
                ) : connect4Game.status === 'waiting' ? (
                  <div className="py-12 space-y-4">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400 font-bold animate-pulse">Waiting for opponent...</p>
                  </div>
                ) : (
                  <div className="py-8 space-y-6">
                    <div className="text-4xl">🏆</div>
                    <div className="space-y-2">
                      <h4 className="text-3xl font-black text-white uppercase tracking-tighter">
                        {connect4Game.winner === username ? 'YOU WON!' : 
                         connect4Game.winner ? `${connect4Game.winner} WON!` : 'DRAW!'}
                      </h4>
                      <p className="text-blue-400 font-black uppercase tracking-widest text-xs">
                        {connect4Game.winner === username ? '+300 Crystals' : 
                         connect4Game.winner ? '-100 Crystals' : 'No crystals changed'}
                      </p>
                    </div>
                  </div>
                )}

                {connect4Game.status === 'playing' && (
                  <div className="flex flex-col gap-3">
                    <div className="text-xs font-black uppercase tracking-widest text-slate-500">
                      {connect4Game.turn === username ? "It's your turn!" : `Waiting for ${connect4Game.turn}...`}
                    </div>
                    <button 
                      onClick={() => handleResign(connect4Game.id, 'connect4')}
                      className="py-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-red-500/20 transition-all"
                    >
                      Resign Game
                    </button>
                  </div>
                )}

                {(connect4Game.status === 'ended' || connect4Game.status === 'resigned') && (
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => {
                        const opponent = connect4Game.players.find((p: string) => p !== username);
                        if (opponent) handlePlayAgainRequest(opponent, 'connect4');
                      }}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Play Again
                    </button>
                    <button 
                      onClick={() => {
                        setIsConnect4Open(false);
                        setConnect4Game(null);
                      }}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-400 font-black rounded-2xl uppercase tracking-widest transition-all"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMemoryMatchOpen && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              <MemoryMatch />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMinesweeperOpen && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              <Minesweeper />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isRealmActive && <RealmEffect />}
      </AnimatePresence>
    </div>
  );
}
