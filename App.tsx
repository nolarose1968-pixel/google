/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useCallback } from 'react';
import { ChatMessage, MessageSender, URLGroup } from './types';
import { generateContentWithUrlContext, getInitialSuggestions } from './services/geminiService';
import KnowledgeBaseManager from './components/KnowledgeBaseManager';
import ChatInterface from './components/ChatInterface';
import AdminDashboard from './components/AdminDashboard';
import { Menu } from 'lucide-react';

const GEMINI_DOCS_URLS = [
  "https://ai.google.dev/gemini-api/docs",
  "https://ai.google.dev/gemini-api/docs/quickstart",
  "https://ai.google.dev/gemini-api/docs/api-key",
  "https://ai.google.dev/gemini-api/docs/libraries",
  "https://ai.google.dev/gemini-api/docs/models",
  "https://ai.google.dev/gemini-api/docs/pricing",
  "https://ai.google.dev/gemini-api/docs/rate-limits",
  "https://ai.google.dev/gemini-api/docs/billing",
  "https://ai.google.dev/gemini-api/docs/changelog",
];

const MODEL_CAPABILITIES_URLS = [
  "https://ai.google.dev/gemini-api/docs/text-generation",
  "https://ai.google.dev/gemini-api/docs/image-generation",
  "https://ai.google.dev/gemini-api/docs/video",
  "https://ai.google.dev/gemini-api/docs/speech-generation",
  "https://ai.google.dev/gemini-api/docs/music-generation",
  "https://ai.google.dev/gemini-api/docs/long-context",
  "https://ai.google.dev/gemini-api/docs/structured-output",
  "https://ai.google.dev/gemini-api/docs/thinking",
  "https://ai.google.dev/gemini-api/docs/function-calling",
  "https://ai.google.dev/gemini-api/docs/document-processing",
  "https://ai.google.dev/gemini-api/docs/image-understanding",
  "https://ai.google.dev/gemini-api/docs/video-understanding",
  "https://ai.google.dev/gemini-api/docs/audio",
  "https://ai.google.dev/gemini-api/docs/code-execution",
  "https://ai.google.dev/gemini-api/docs/grounding",
];

const BUN_DOCS_URLS = [
  "https://bun.sh/docs/cli/bunx",
  "https://bun.com/docs/runtime/bun-apis",
  "https://bun.com/docs/api/yaml",
];

const BUN_YAML_GUIDE_TEXT = `
Here’s the complete, copy-paste guide for importing YAML files at runtime with Bun—no external packages needed.

---

### ✅ 1.  **Import YAML directly (ESM)**

\`\`\`ts
// config.yml
// port: 3000
// debug: true

import config from "./config.yml" with { type: "yaml" };
console.log(config.port); // 3000
\`\`\`

**Rules**
- File must end in \`.yml\` or \`.yaml\`.
- \`with { type: "yaml" }\` is **required** for ESM.
- Works for **both** \`import\` and \`require\`.

---

### ✅ 2.  **Dynamic loading (CommonJS)**

\`\`\`ts
const config = require("./config.yml");
console.log(config.debug); // true
\`\`\`

---

### ✅ 3.  **Hot-reload YAML (dev only)**

\`\`\`ts
// auto-reload on edit
Bun.watch("config.yml", () => {
  const cfg = await import("./config.yml", { with: { type: "yaml" } });
  console.log("Reloaded", cfg.default);
});
\`\`\`

---

### ✅ 4.  **Environment variables inside YAML**

\`\`\`ts
// config.yml
// port: \${PORT:-3000}

const cfg = await import("./config.yml", { with: { type: "yaml" } });
// cfg.default.port === process.env.PORT || 3000
\`\`\`

---

### ✅ 5.  **Save YAML back to disk**

\`\`\`ts
import { stringify } from "yaml";
await Bun.write("config.yml", stringify(cfg, { indent: 2 }));
\`\`\`

---

### ✅ 6.  **Bundle-time optimization**

\`\`\`bash
bun build app.ts --outdir=dist
\`\`\`

YAML is **parsed at build time** → zero runtime cost.

---

**That’s it**—import, hot-reload, bundle, done.
`;

const BUN_NATIVE_CHEATSHEET_TEXT = `
Here’s the **final Bun-native cheat-sheet**—everything you can still add **without installing a single package**:

| **Need** | **Bun-Native API** | **One-liner** |
|----------|--------------------|---------------|
| **Password hashing** | \`Bun.password.hash\` | \`await Bun.password.hash("pw")\` |
| **Hash (non-crypto)** | \`Bun.hash.wyhash\` | \`Bun.hash("data")\` |
| **HMAC / SHA-256** | \`new Bun.CryptoHasher("sha256")\` | \`hasher.update("data").digest("hex")\` |
| **Cron jobs** | \`Bun.cron\` | \`Bun.cron("*/5 * * * *", () => {})\` |
| **Workers** | \`new Worker("worker.ts")\` | Multi-thread CPU work |
| **Subprocess** | \`Bun.spawn(["ls"])\` | Run shell commands |
| **HTTP client** | \`fetch\` | Built-in |
| **WebSocket client** | \`new WebSocket("wss://...")\` | Real-time client |
| **UUID** | \`crypto.randomUUID()\` | v4 UUIDs |
| **Glob** | \`Bun.glob("**/*.ts")\` | File discovery |
| **Watch** | \`Bun.watch("src", reload)\` | Hot-reload files |
| **Env vars** | \`process.env\` | Auto-loaded from \`.env\` |

---

### ✅  **You now have the *entire* Bun-native stack**

- **YAML configs** → \`import "./file.yml" with { type: "yaml" }\`
- **SQLite DB** → \`new Bun.sqlite("app.db")\`
- **HTTP server** → \`Bun.serve({ port: 3000 })\`
- **Password hashing** → \`await Bun.password.hash("pw")\`
- **Cron jobs** → \`Bun.cron("*/5 * * * *", () => {})\`
- **Everything else** → listed above

**Zero external dependencies, zero bloat, 100 % Bun-native.**
`;

const BUN_RELEASE_NOTES_TEXT = `
package.json sideEffects now supports glob patterns
Bun's bundler now supports using glob patterns in the sideEffects field of package.json. This allows for more precise tree-shaking and can lead to smaller bundle sizes, especially when using component libraries that rely on this feature.

Previously, using a glob pattern would cause Bun to de-optimize the entire package. Now, Bun correctly identifies which files have side effects based on the provided patterns.

Supported patterns include *, ?, **, [], and {}.

// package.json
{
  "name": "my-package",
  "sideEffects": ["**/*.css", "./src/setup.js", "./src/components/*.js"]
}
In the example above, Bun will correctly preserve all CSS files, src/setup.js, and any JavaScript files directly inside src/components/, while tree-shaking other modules if they are not used.

Thanks to @RiskyMH for the contribution

Customize User-Agent with the --user-agent flag
A new --user-agent flag has been added to the Bun CLI. This allows you to override the default User-Agent header for all HTTP requests made using fetch() within your application. This is useful for identifying your application to external services or for APIs that require a specific User-Agent.

agent.js
const response = await fetch("https://httpbin.org/user-agent");
const data = await response.json();
console.log(data["user-agent"]);
# Run with a custom user agent
bun --user-agent "MyCustomApp/1.0" agent.js
MyCustomApp/1.0

# Without the flag, it uses the default
bun agent.js
Bun/1.2.18
Node.js compatibility improvements
Fixed: TypeError when using ws that could occur when a WebSocket upgrade is aborted or fails (server-side)
Fixed: process.exit() in a Worker now correctly notifies N-API callers that the VM is terminating, improving Node.js compatibility.
Fixed: assertion failure during process exit when using NAPI addons, such as node-sqlite3, that trigger garbage collection within their finalizers.
Fixed: assertion failure that could occur in native addons when napi_is_exception_pending is called from an object finalizer.
Fixed: assertion failure when reading a file with an odd number of bytes using utf16le or ucs2 encoding.
Fixed: assertion failure when terminating a Worker that called process.exit.
Fixed: assertion failure when using N-API native addons like lmdb that attempt to remove a cleanup hook that has already been removed or was never added. Bun's behavior is now aligned with Node.js, which silently ignores this operation.
Fixed: bug in child_process that occurred when stdio streams were destroyed too quickly. Bun now stream.Readable and stream.Writable instances just like Node.js.
Fixed: bug when Error.prepareStackTrace was called with a null, undefined, or other non-array value as the second argument.
Fixed: bug where exceptions thrown from N-API modules were propagated to JavaScript too quickly, which could lead to a crash.
Fixed: bug where readline.createInterface() from node:readline/promises did not implement [Symbol.dispose], preventing its use with using declarations.
Fixed: bugs in structuredClone where certain non-transferable objects were handled incorrectly.
Fixed: deadlock in net.BlockList that could occur when the same instance was accessed from multiple threads simultaneously.
Fixed: rare race condition in inter-process communication (IPC) that could lead to a crash when using node:cluster.
Fixed: regression in node:crypto where functions like crypto.sign() would fail when using lowercase algorithm names, such as 'rsa-sha256'. This improves compatibility with Node.js and fixes libraries like mailauth.
Bundler & parser bugfixes
Fixed: assertion failure in the JavaScript lexer when parsing an invalid template string in a JSX element, such as <div a=\\\`/>\\\`.
Fixed: assertion failure in the CSS parser when bundling stylesheets with large floating-point values, such as those generated by TailwindCSS's rounded-full utility.
Fixed a bug where String contains an invalid character would be thrown when rendering multiple frontend errors in Bun's frontend development server.
Bun.SQL bugfixes
Fixed: PostgresError is now exported from the bun module, allowing for type-safe error handling like error instanceof PostgresError
Fixed: Unix domain sockets would fail to connect when using PostgreSQL in certain configurations, often resulting in a PostgresError: Connection closed.
sql(["a", "b", "c"]) now supports string arrays in WHERE IN clauses. Thanks to @zenazn for the contribution.
bun install bugfixes
Fixed: A UI flickering issue in bun update --interactive has been resolved, providing a smoother experience.
Fixed: yarn.lock migrations for packages with long version strings, such as those that include git commit SHAs
Fixed: assertion failure in Bun's logger that could occur when processing source locations.
Fixed: assertion failure in bun install when parsing a malformed or oversized integrity hash in a bun.lockb file
Fixed: assertion failure that could occur when parsing a package.json with top-level catalog configurations.
Fixed: bug where bun init would list CLAUDE.md twice in the summary of created files.
`;

const INITIAL_URL_GROUPS: URLGroup[] = [
  { id: 'gemini-overview', name: 'Gemini Docs Overview', urls: GEMINI_DOCS_URLS },
  { id: 'model-capabilities', name: 'Model Capabilities', urls: MODEL_CAPABILITIES_URLS },
  { id: 'bun-docs', name: 'Bun Docs', urls: BUN_DOCS_URLS },
  { id: 'bun-yaml', name: 'Bun YAML Guide', urls: [], textContent: BUN_YAML_GUIDE_TEXT },
  { id: 'bun-cheatsheet', name: 'Bun-Native Cheat-Sheet', urls: [], textContent: BUN_NATIVE_CHEATSHEET_TEXT },
  { id: 'bun-releases', name: 'Bun Release Notes', urls: [], textContent: BUN_RELEASE_NOTES_TEXT },
];

type View = 'docs' | 'admin';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('docs');

  // State for Documentation Browser
  const [urlGroups, setUrlGroups] = useState<URLGroup[]>(INITIAL_URL_GROUPS);
  const [activeUrlGroupId, setActiveUrlGroupId] = useState<string>(INITIAL_URL_GROUPS[0].id);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [initialQuerySuggestions, setInitialQuerySuggestions] = useState<string[]>([]);
  
  const MAX_URLS = 20;

  const activeGroup = urlGroups.find(group => group.id === activeUrlGroupId);
  
   useEffect(() => {
    if (activeView !== 'docs') return;

    const apiKey = process.env.API_KEY;
    const currentActiveGroup = urlGroups.find(group => group.id === activeUrlGroupId);
    const welcomeMessageText = !apiKey 
        ? 'ERROR: Gemini API Key (process.env.API_KEY) is not configured. Please set this environment variable to use the application.'
        : `Welcome to Documentation Browser! You're currently browsing content from: "${currentActiveGroup?.name || 'None'}". Just ask me questions, or try one of the suggestions below to get started`;
    
    setChatMessages([{
      id: `system-welcome-${activeUrlGroupId}-${Date.now()}`,
      text: welcomeMessageText,
      sender: MessageSender.SYSTEM,
      timestamp: new Date(),
    }]);
  }, [activeUrlGroupId, urlGroups, activeView]); 


  const fetchAndSetInitialSuggestions = useCallback(async (group: URLGroup | undefined) => {
    if (!group || (group.urls.length === 0 && !group.textContent)) {
      setInitialQuerySuggestions([]);
      return;
    }
      
    setIsFetchingSuggestions(true);
    setInitialQuerySuggestions([]); 

    try {
      const response = await getInitialSuggestions(group); 
      let suggestionsArray: string[] = [];
      if (response.text) {
        try {
          let jsonStr = response.text.trim();
          const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s; 
          const match = jsonStr.match(fenceRegex);
          if (match && match[2]) {
            jsonStr = match[2].trim();
          }
          const parsed = JSON.parse(jsonStr);
          if (parsed && Array.isArray(parsed.suggestions)) {
            suggestionsArray = parsed.suggestions.filter((s: unknown) => typeof s === 'string');
          } else {
            console.warn("Parsed suggestions response, but 'suggestions' array not found or invalid:", parsed);
             setChatMessages(prev => [...prev, { id: `sys-err-suggestion-fmt-${Date.now()}`, text: "Received suggestions in an unexpected format.", sender: MessageSender.SYSTEM, timestamp: new Date() }]);
          }
        } catch (parseError) {
          console.error("Failed to parse suggestions JSON:", parseError, "Raw text:", response.text);
          setChatMessages(prev => [...prev, { id: `sys-err-suggestion-parse-${Date.now()}`, text: "Error parsing suggestions from AI.", sender: MessageSender.SYSTEM, timestamp: new Date() }]);
        }
      }
      setInitialQuerySuggestions(suggestionsArray.slice(0, 4)); 
    } catch (e: any) {
      const errorMessage = e.message || 'Failed to fetch initial suggestions.';
      setChatMessages(prev => [...prev, { id: `sys-err-suggestion-fetch-${Date.now()}`, text: `Error fetching suggestions: ${errorMessage}`, sender: MessageSender.SYSTEM, timestamp: new Date() }]);
    } finally {
      setIsFetchingSuggestions(false);
    }
  }, []); 

  useEffect(() => {
    if (activeView === 'docs' && activeGroup && process.env.API_KEY) { 
        fetchAndSetInitialSuggestions(activeGroup);
    } else {
        setInitialQuerySuggestions([]); 
    }
  }, [activeGroup, fetchAndSetInitialSuggestions, activeView]); 


  const handleAddUrl = (url: string) => {
    setUrlGroups(prevGroups => 
      prevGroups.map(group => {
        if (group.id === activeUrlGroupId) {
          if (group.urls.length < MAX_URLS && !group.urls.includes(url)) {
            return { ...group, urls: [...group.urls, url] };
          }
        }
        return group;
      })
    );
  };

  const handleRemoveUrl = (urlToRemove: string) => {
    setUrlGroups(prevGroups =>
      prevGroups.map(group => {
        if (group.id === activeUrlGroupId) {
          return { ...group, urls: group.urls.filter(url => url !== urlToRemove) };
        }
        return group;
      })
    );
  };

  const handleSendMessage = async (query: string) => {
    if (!query.trim() || isLoading || isFetchingSuggestions) return;

    const apiKey = process.env.API_KEY;
    if (!apiKey) {
       setChatMessages(prev => [...prev, {
        id: `error-apikey-${Date.now()}`,
        text: 'ERROR: API Key (process.env.API_KEY) is not configured. Please set it up to send messages.',
        sender: MessageSender.SYSTEM,
        timestamp: new Date(),
      }]);
      return;
    }
    
    setIsLoading(true);
    setInitialQuerySuggestions([]); 

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      text: query,
      sender: MessageSender.USER,
      timestamp: new Date(),
    };
    
    const modelPlaceholderMessage: ChatMessage = {
      id: `model-response-${Date.now()}`,
      text: 'Thinking...', 
      sender: MessageSender.MODEL,
      timestamp: new Date(),
      isLoading: true,
    };

    setChatMessages(prevMessages => [...prevMessages, userMessage, modelPlaceholderMessage]);

    try {
      const response = await generateContentWithUrlContext(query, activeGroup);
      setChatMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === modelPlaceholderMessage.id
            ? { ...modelPlaceholderMessage, text: response.text || "I received an empty response.", isLoading: false, urlContext: response.urlContextMetadata }
            : msg
        )
      );
    } catch (e: any) {
      const errorMessage = e.message || 'Failed to get response from AI.';
      setChatMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === modelPlaceholderMessage.id
            ? { ...modelPlaceholderMessage, text: `Error: ${errorMessage}`, sender: MessageSender.SYSTEM, isLoading: false } 
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQueryClick = (query: string) => {
    handleSendMessage(query);
  };
  
  const chatPlaceholder = (activeGroup?.urls?.length || 0) > 0 || !!activeGroup?.textContent
    ? `Ask questions about "${activeGroup?.name || 'current documents'}"...`
    : "Select a group to enable chat.";

  const AppHeader = () => (
    <header className="p-4 border-b border-[rgba(255,255,255,0.05)] bg-[#1E1E1E] w-full flex justify-between items-center flex-shrink-0 z-40">
      <div className="flex items-center gap-3">
        {activeView === 'docs' && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-1.5 text-[#A8ABB4] hover:text-white rounded-md hover:bg-white/10 transition-colors md:hidden"
            aria-label="Open knowledge base"
          >
            <Menu size={20} />
          </button>
        )}
        <div>
          <h1 className="text-xl font-semibold text-[#E2E2E2]">
            {activeView === 'docs' ? 'Documentation Browser' : 'Admin Dashboard'}
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button 
          onClick={() => setActiveView('docs')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${activeView === 'docs' ? 'bg-white/10 text-white' : 'text-[#A8ABB4] hover:bg-white/5'}`}
        >
          Documentation
        </button>
        <button 
          onClick={() => setActiveView('admin')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${activeView === 'admin' ? 'bg-white/10 text-white' : 'text-[#A8ABB4] hover:bg-white/5'}`}
        >
          Admin Dashboard
        </button>
      </div>
    </header>
  );

  return (
    <div className="h-screen max-h-screen antialiased relative overflow-x-hidden bg-[#121212] text-[#E2E2E2] flex flex-col">
      <AppHeader />
      
      {/* Overlay for mobile docs view */}
      {isSidebarOpen && activeView === 'docs' && (
        <div 
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      
      <main className="flex-grow min-h-0">
        {activeView === 'docs' ? (
          <div className="flex h-full w-full md:p-4 md:gap-4">
            {/* Sidebar */}
            <div className={`
              fixed top-0 left-0 h-full w-11/12 max-w-sm z-30 transform transition-transform ease-in-out duration-300 p-3
              md:static md:p-0 md:w-1/3 lg:w-1/4 md:h-full md:max-w-none md:translate-x-0 md:z-auto bg-[#121212] md:bg-transparent
              ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
              <KnowledgeBaseManager
                activeGroup={activeGroup}
                onAddUrl={handleAddUrl}
                onRemoveUrl={handleRemoveUrl}
                maxUrls={MAX_URLS}
                urlGroups={urlGroups}
                activeUrlGroupId={activeUrlGroupId}
                onSetGroupId={setActiveUrlGroupId}
                onCloseSidebar={() => setIsSidebarOpen(false)}
              />
            </div>

            {/* Chat Interface */}
            <div className="w-full h-full p-3 md:p-0 md:w-2/3 lg:w-3/4">
              <ChatInterface
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                placeholderText={chatPlaceholder}
                initialQuerySuggestions={initialQuerySuggestions}
                onSuggestedQueryClick={handleSuggestedQueryClick}
                isFetchingSuggestions={isFetchingSuggestions}
              />
            </div>
          </div>
        ) : (
          <AdminDashboard />
        )}
      </main>
    </div>
  );
};

export default App;
