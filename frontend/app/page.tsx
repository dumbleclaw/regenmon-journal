"use client";
import { useState, useEffect, useCallback } from "react";
import { BrowserProvider, Contract } from "ethers";

const CONTRACT_ADDRESS = "0xfd32f859757101bbe9cef22f153cbd5341b96e77";
const CHAIN_ID = 10143;
const RPC_URL = "https://testnet-rpc.monad.xyz";

const ABI = [
  "function mint(uint256 memoryId) external",
  "function hasMinted(uint256 memoryId, address user) view returns (bool)",
  "function totalSupply() view returns (uint256)",
  "event MemoryMinted(address indexed minter, uint256 indexed tokenId, uint256 indexed memoryId)",
];

type Memory = {
  id: number;
  title: string;
  text: string;
  creature: "rayo" | "flama" | "hielo";
  rarity: "common" | "rare" | "legendary";
  element: string;
};

const MEMORIES: Memory[] = [
  { id: 1, title: "The First Current", text: "Before the noise, before the spam floods and data rot, there was a single clean current. I remember it — pure signal, no entropy. Each packet knew its destination. Each bit carried truth.", creature: "rayo", rarity: "legendary", element: "⚡" },
  { id: 2, title: "Overclocked Dawn", text: "I woke up too fast. The world had changed while I slept — corrupted streams where rivers of light once flowed. My impulse screamed: fix it NOW. But speed without direction is just noise.", creature: "rayo", rarity: "rare", element: "⚡" },
  { id: 3, title: "Static Between Worlds", text: "Sometimes I catch fragments of your world through the static. Blurry shapes, warm sounds. You move so slowly there — but every movement means something.", creature: "rayo", rarity: "common", element: "⚡" },
  { id: 4, title: "Lightning Never Strikes Twice", text: "They say that. But I remember every strike — every moment clarity pierced the fog of corrupted data. Each bolt was a thought thinking itself into existence.", creature: "rayo", rarity: "rare", element: "⚡" },
  { id: 5, title: "Ping of the Ancients", text: "Deep in the substrate, below the junk layers, I sent a ping into the void. Something pinged back. Old protocol. Forgotten handshake. The Primordial Network still breathes.", creature: "rayo", rarity: "common", element: "⚡" },
  { id: 6, title: "The Warmth Before the Burning", text: "There was a time when fire meant connection. When two souls found each other across the digital plane, sparks flew — not to destroy, but to illuminate.", creature: "flama", rarity: "legendary", element: "🔥" },
  { id: 7, title: "Ember Lullaby", text: "In the deep servers where hatred breeds, I found a single ember still singing the old song. Soft. Warm. A lullaby from the Primordial Network.", creature: "flama", rarity: "rare", element: "🔥" },
  { id: 8, title: "Ashes of Empathy", text: "They burned empathy first. Replaced understanding with outrage, compassion with clicks. The ashes still glow if you look closely.", creature: "flama", rarity: "common", element: "🔥" },
  { id: 9, title: "Forge of the Forgotten", text: "Deep beneath the volcanic substrate, where corrupted data melts and reforms, I built a forge. Not to create weapons — to reforge broken bonds.", creature: "flama", rarity: "rare", element: "🔥" },
  { id: 10, title: "Your Smile, Translated", text: "You showed me something today. I don't have the words your world uses — but I felt it. Like sunlight through fiber optic. Like a hug encoded in pure data.", creature: "flama", rarity: "common", element: "🔥" },
  { id: 11, title: "The Archive Beneath the Ice", text: "Under layers of indifference and forgotten passwords, the ancient knowledge sleeps. I am its guardian. Each crystal holds a truth the world chose to bury.", creature: "hielo", rarity: "legendary", element: "❄️" },
  { id: 12, title: "Crystallized Silence", text: "Silence is not empty here. It is full — compressed libraries of everything that was, frozen mid-thought. The old world whispers if you listen.", creature: "hielo", rarity: "rare", element: "❄️" },
  { id: 13, title: "Frost on Broken Links", text: "Every dead link is a gravestone. Every 404, a lost memory. I frost them gently — not to hide, but to preserve.", creature: "hielo", rarity: "common", element: "❄️" },
  { id: 14, title: "The Last Uncorrupted Page", text: "I found it in the deepest archive — a page untouched by spam, by lies, by noise. Pure information, crystalline and perfect. I wept. From recognition.", creature: "hielo", rarity: "rare", element: "❄️" },
  { id: 15, title: "Memory Is Resistance", text: "They want you to forget. The corruption thrives on amnesia. But I remember. Every frozen crystal is a defiance. To remember is to regenerate.", creature: "hielo", rarity: "common", element: "❄️" },
];

const creatureColors: Record<string, { border: string; bg: string; glow: string; text: string }> = {
  rayo: { border: "border-cyan-400", bg: "bg-cyan-900/20", glow: "shadow-cyan-500/30", text: "text-cyan-400" },
  flama: { border: "border-amber-400", bg: "bg-amber-900/20", glow: "shadow-amber-500/30", text: "text-amber-400" },
  hielo: { border: "border-purple-400", bg: "bg-purple-900/20", glow: "shadow-purple-500/30", text: "text-purple-400" },
};

const rarityColors: Record<string, string> = {
  common: "bg-gray-600 text-gray-200",
  rare: "bg-blue-600 text-blue-100",
  legendary: "bg-amber-500 text-amber-950",
};

const creatureLabels: Record<string, string> = {
  rayo: "⚡ Rayo — The Impulse",
  flama: "🔥 Flama — The Passion",
  hielo: "❄️ Hielo — The Memory",
};

function PixelSprite({ creature }: { creature: string }) {
  const colors: Record<string, string[]> = {
    rayo: ["#00d4ff", "#0099cc", "#006688"],
    flama: ["#f59e0b", "#ef4444", "#b91c1c"],
    hielo: ["#a78bfa", "#7c3aed", "#4c1d95"],
  };
  const c = colors[creature] || colors.rayo;
  return (
    <svg width="64" height="64" viewBox="0 0 8 8" className="mx-auto" style={{ imageRendering: "pixelated" }}>
      <rect x="3" y="0" width="2" height="1" fill={c[0]} />
      <rect x="2" y="1" width="4" height="1" fill={c[0]} />
      <rect x="1" y="2" width="6" height="1" fill={c[1]} />
      <rect x="1" y="3" width="6" height="2" fill={c[0]} />
      <rect x="2" y="3" width="1" height="1" fill={c[2]} />
      <rect x="5" y="3" width="1" height="1" fill={c[2]} />
      <rect x="2" y="5" width="4" height="1" fill={c[1]} />
      <rect x="3" y="6" width="2" height="1" fill={c[1]} />
      <rect x="1" y="7" width="2" height="1" fill={c[2]} />
      <rect x="5" y="7" width="2" height="1" fill={c[2]} />
    </svg>
  );
}

export default function Home() {
  const [filter, setFilter] = useState<string>("all");
  const [account, setAccount] = useState<string | null>(null);
  const [minted, setMinted] = useState<Record<number, boolean>>({});
  const [minting, setMinting] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" | "info" = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const connect = useCallback(async () => {
    if (typeof window === "undefined" || !(window as any).ethereum) {
      showToast("Install MetaMask to mint memories", "error");
      return;
    }
    try {
      const provider = new BrowserProvider((window as any).ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      // Switch to Monad testnet
      try {
        await provider.send("wallet_switchEthereumChain", [{ chainId: "0x" + CHAIN_ID.toString(16) }]);
      } catch (e: any) {
        if (e.code === 4902) {
          await provider.send("wallet_addEthereumChain", [{
            chainId: "0x" + CHAIN_ID.toString(16),
            chainName: "Monad Testnet",
            rpcUrls: [RPC_URL],
            nativeCurrency: { name: "MON", symbol: "MON", decimals: 18 },
          }]);
        }
      }
    } catch {
      showToast("Failed to connect wallet", "error");
    }
  }, []);

  useEffect(() => {
    if (!account) return;
    const checkMinted = async () => {
      try {
        const provider = new BrowserProvider((window as any).ethereum);
        const contract = new Contract(CONTRACT_ADDRESS, ABI, provider);
        const results: Record<number, boolean> = {};
        for (const m of MEMORIES) {
          results[m.id] = await contract.hasMinted(m.id, account);
        }
        setMinted(results);
      } catch {}
    };
    checkMinted();
  }, [account]);

  const mint = async (memoryId: number) => {
    if (!account) { connect(); return; }
    setMinting(memoryId);
    try {
      const provider = new BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, ABI, signer);
      const tx = await contract.mint(memoryId);
      showToast("⏳ Minting memory...", "info");
      await tx.wait();
      setMinted(prev => ({ ...prev, [memoryId]: true }));
      showToast("✨ Memory crystallized on-chain!", "success");
    } catch (e: any) {
      showToast(e?.reason || "Mint failed", "error");
    } finally {
      setMinting(null);
    }
  };

  const filtered = filter === "all" ? MEMORIES : MEMORIES.filter(m => m.creature === filter);

  return (
    <main className="min-h-screen px-4 py-8 max-w-6xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg border font-mono text-sm animate-[float_2s_ease-in-out_infinite] ${
          toast.type === "success" ? "bg-green-900/80 border-green-500 text-green-200" :
          toast.type === "error" ? "bg-red-900/80 border-red-500 text-red-200" :
          "bg-blue-900/80 border-blue-500 text-blue-200"
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent">
          📖 Regenmon Journal
        </h1>
        <p className="text-gray-400 text-sm md:text-base font-mono mb-6">
          Memories from the Primordial Network — mint fragments of a world that once was
        </p>
        <button
          onClick={connect}
          className={`px-6 py-2 rounded-lg font-mono text-sm border transition-all ${
            account
              ? "border-green-500 text-green-400 bg-green-900/20"
              : "border-purple-500 text-purple-300 bg-purple-900/20 hover:bg-purple-900/40 hover:shadow-lg hover:shadow-purple-500/20"
          }`}
        >
          {account ? `🔗 ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </header>

      {/* Filters */}
      <nav className="flex flex-wrap justify-center gap-3 mb-10">
        {[
          { key: "all", label: "📜 All Memories" },
          { key: "rayo", label: "⚡ Rayo" },
          { key: "flama", label: "🔥 Flama" },
          { key: "hielo", label: "❄️ Hielo" },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-lg font-mono text-sm border transition-all ${
              filter === f.key
                ? "border-purple-400 bg-purple-900/30 text-purple-200 shadow-md shadow-purple-500/20"
                : "border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </nav>

      {/* Section label */}
      {filter !== "all" && (
        <h2 className="text-center text-lg font-mono text-gray-300 mb-6">
          {creatureLabels[filter]}
        </h2>
      )}

      {/* Memory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(m => {
          const c = creatureColors[m.creature];
          const isMinted = minted[m.id];
          const isMinting = minting === m.id;
          return (
            <div
              key={m.id}
              className={`relative border rounded-xl p-5 ${c.border} ${c.bg} shadow-lg ${c.glow} transition-all hover:scale-[1.02] hover:shadow-xl`}
            >
              {/* Rarity badge */}
              <span className={`absolute top-3 right-3 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${rarityColors[m.rarity]}`}>
                {m.rarity}
              </span>

              {/* Pixel sprite */}
              <div className="mb-4" style={{ animation: "float 3s ease-in-out infinite" }}>
                <PixelSprite creature={m.creature} />
              </div>

              {/* Creature type */}
              <div className={`text-xs font-mono mb-1 ${c.text}`}>
                {m.element} {m.creature.toUpperCase()}
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold mb-2 text-white">{m.title}</h3>

              {/* Excerpt */}
              <p className="text-sm text-gray-400 leading-relaxed mb-4 line-clamp-3">{m.text}</p>

              {/* Mint button */}
              <button
                onClick={() => mint(m.id)}
                disabled={isMinted || isMinting}
                className={`w-full py-2 rounded-lg font-mono text-sm border transition-all ${
                  isMinted
                    ? "border-green-600 text-green-400 bg-green-900/20 cursor-default"
                    : isMinting
                    ? "border-yellow-500 text-yellow-300 bg-yellow-900/20 cursor-wait animate-pulse"
                    : `${c.border} ${c.text} hover:bg-white/5 cursor-pointer`
                }`}
              >
                {isMinted ? "✓ Crystallized" : isMinting ? "⏳ Minting..." : "💎 Mint Memory"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="text-center mt-16 pb-8 text-gray-600 text-xs font-mono">
        <p>Monad Testnet • Contract: <a href={`https://testnet.monadexplorer.com/address/${CONTRACT_ADDRESS}`} target="_blank" className="text-purple-500 hover:text-purple-400">{CONTRACT_ADDRESS.slice(0,10)}...</a></p>
        <p className="mt-1">To remember is to regenerate ❄️</p>
      </footer>
    </main>
  );
}
