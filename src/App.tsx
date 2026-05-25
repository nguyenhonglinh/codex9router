import { useState, useCallback } from 'react';
import { ArrowRight, Copy, Check, AlertCircle, RefreshCw, FileJson, Zap } from 'lucide-react';

interface ChatGPTSession {
  user?: {
    id?: string;
    email?: string;
  };
  account?: {
    id?: string;
    planType?: string;
  };
  accessToken?: string;
  sessionToken?: string;
}

interface CodexConnection {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  testStatus: string;
  expiresIn: number;
  providerSpecificData: {
    chatgptAccountId: string;
    chatgptPlanType: string;
  };
  id: string;
  provider: string;
  authType: string;
  name: string;
  email: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function convertSessionToCodex(session: ChatGPTSession, priority: number = 1): CodexConnection {
  const now = new Date();
  const expiresIn = 864000; // 10 days in seconds
  const expiresAt = new Date(now.getTime() + expiresIn * 1000);

  return {
    accessToken: session.accessToken || '',
    refreshToken: session.sessionToken || '',
    expiresAt: expiresAt.toISOString(),
    testStatus: 'active',
    expiresIn,
    providerSpecificData: {
      chatgptAccountId: session.account?.id || '',
      chatgptPlanType: session.account?.planType || 'plus',
    },
    id: generateUUID(),
    provider: 'codex',
    authType: 'oauth',
    name: session.user?.email || '',
    email: session.user?.email || '',
    priority,
    isActive: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}

function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [priority, setPriority] = useState(1);

  const handleConvert = useCallback(() => {
    setError('');
    setOutput('');

    if (!input.trim()) {
      setError('Vui long dan JSON session vao.');
      return;
    }

    try {
      const session: ChatGPTSession = JSON.parse(input);

      if (!session.accessToken) {
        setError('Khong tim thay accessToken trong JSON. Vui long kiem tra lai.');
        return;
      }

      const codexConnection = convertSessionToCodex(session, priority);
      setOutput(JSON.stringify(codexConnection, null, 2));
    } catch {
      setError('JSON khong hop le. Vui long kiem tra lai dinh dang.');
    }
  }, [input, priority]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const handleCopyFull = useCallback(async () => {
    if (!output) return;
    try {
      const connection = JSON.parse(output);
      const fullBackup = {
        settings: {},
        providerConnections: [connection],
        providerNodes: [],
        proxyPools: [],
        apiKeys: [],
        combos: [],
        modelAliases: {},
        customModels: [],
        mitmAlias: {},
        pricing: {},
      };
      await navigator.clipboard.writeText(JSON.stringify(fullBackup, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput('');
    setError('');
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-600/30 flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Session to 9Router Converter
            </h1>
          </div>
          <p className="text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
            Chuyen doi ChatGPT Auth Session sang dinh dang Codex provider connection cua 9Router
          </p>
        </div>

        {/* Priority control */}
        <div className="flex justify-center mb-6 animate-fade-in">
          <div className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5">
            <label className="text-sm text-gray-400 font-medium">Priority:</label>
            <input
              type="number"
              min={1}
              max={99}
              value={priority}
              onChange={(e) => setPriority(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-16 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-center text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 animate-fade-in">
          {/* Input panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileJson className="w-4 h-4 text-gray-500" />
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ChatGPT Auth Session
                </span>
              </div>
              <button
                onClick={handleClear}
                className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Dan JSON auth session vao day...'
              className="flex-1 min-h-[400px] bg-gray-900 border border-gray-800 rounded-xl p-4 text-sm font-mono text-gray-300 placeholder-gray-600 resize-none focus:outline-none focus:border-emerald-600/50 focus:ring-1 focus:ring-emerald-600/20 transition-all textarea-scrollbar"
              spellCheck={false}
            />
          </div>

          {/* Output panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileJson className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  9Router Codex Connection
                </span>
              </div>
              {output && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyFull}
                    className="text-xs text-gray-500 hover:text-emerald-400 flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    Copy Full Backup
                  </button>
                  <button
                    onClick={handleCopy}
                    className="text-xs text-gray-500 hover:text-emerald-400 flex items-center gap-1 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 min-h-[400px] bg-gray-900 border border-gray-800 rounded-xl p-4 overflow-auto textarea-scrollbar">
              {error ? (
                <div className="flex items-start gap-2 text-red-400">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              ) : output ? (
                <pre className="text-sm font-mono text-emerald-300 whitespace-pre-wrap break-all">
                  {output}
                </pre>
              ) : (
                <p className="text-sm text-gray-600 italic">
                  Ket qua se hien thi o day sau khi chuyen doi...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Convert button */}
        <div className="flex justify-center mt-6 animate-fade-in">
          <button
            onClick={handleConvert}
            className="group flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-8 py-3 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-emerald-600/20 active:scale-95"
          >
            <span>Chuyen doi</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Info section */}
        <div className="mt-10 bg-gray-900/50 border border-gray-800 rounded-xl p-5 animate-fade-in">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Huong dan su dung</h3>
          <ol className="text-sm text-gray-500 space-y-2 list-decimal list-inside">
            <li>Dan JSON auth session cua ChatGPT vao o ben trai (bao gom accessToken, sessionToken, user, account)</li>
            <li>Chinh priority neu can (mac dinh la 1)</li>
            <li>Nhan "Chuyen doi" de tao codex provider connection</li>
            <li>Copy ket qua va them vao mang <code className="text-emerald-400 bg-gray-800 px-1.5 py-0.5 rounded text-xs">providerConnections</code> trong file backup cua 9Router</li>
            <li>Hoac nhan "Copy Full Backup" de lay dinh dang backup day du co the import truc tiep</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default App;
