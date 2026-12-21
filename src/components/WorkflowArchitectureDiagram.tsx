import { useState } from 'react';

interface WorkflowArchitectureDiagramProps {
  theme: 'light' | 'dark';
}

type ArchNodeId = 'inputs' | 'fix' | 'proxy' | 'router' | 'outputs';

const NODE_DETAILS: Record<
  ArchNodeId,
  {
    label: string;
    layer: string;
    summary: string;
    route: string;
  }
> = {
  inputs: {
    label: 'Multi-Modal Input Layer',
    layer: 'Client Browser',
    summary:
      'Accepts typed drafts, clipboard paste, Web Speech API microphone dictation, and plain-text file imports (.txt, .md, .csv, .srt) with live word and 15,000-character counting.',
    route: 'Browser Editor → Draft Buffer',
  },
  fix: {
    label: 'Sentence Repair & Pre-Processor',
    layer: 'Client + /api/fix-sentence',
    summary:
      'Optionally corrects grammar, spelling, punctuation, and sentence structure in the original language before translation, keeping the prior draft cached for one-click Undo.',
    route: 'POST /api/fix-sentence',
  },
  proxy: {
    label: 'Express Security Proxy',
    layer: 'Isolated Server Boundary',
    summary:
      'Validates character bounds, enforces per-IP rate limiting (40 req/min), verifies the free-only model allowlist, and attaches OPENROUTER_API_KEY strictly on the server.',
    route: 'POST /api/translate · Key Isolated',
  },
  router: {
    label: 'OpenRouter Free Model Router',
    layer: 'Server Orchestration',
    summary:
      'Syncs live zero-cost OpenRouter text models every 10 minutes, strips reasoning tags before JSON parsing, and automatically retries via openrouter/free on 429, 502, or 503 errors.',
    route: 'GET /api/status · Auto Failover',
  },
  outputs: {
    label: 'Structured Output & Local Vault',
    layer: 'Client Browser Storage',
    summary:
      'Renders translated copy with RTL script alignment, phonetic pronunciation, speech playback, and private browser-local history with CSV export.',
    route: 'Split Pane · TTS · localStorage',
  },
};

export function WorkflowArchitectureDiagram({
  theme,
}: WorkflowArchitectureDiagramProps) {
  const [activeNode, setActiveNode] = useState<ArchNodeId>('router');

  const isDark = theme === 'dark';

  // Twilight Dusk palette tokens (#161E2F, #242F49, #384358, #FFA586, #B51A2B, #541A2E)
  const colors = {
    canvasBg: isDark ? '#161E2F' : '#FFFFFF',
    zoneFill: isDark ? 'rgba(36, 47, 73, 0.52)' : '#FAF7F6',
    serverZoneFill: isDark ? 'rgba(84, 26, 46, 0.36)' : 'rgba(255, 165, 134, 0.16)',
    zoneStroke: isDark ? '#384358' : '#DDD6D7',
    serverZoneStroke: isDark ? '#B51A2B' : '#B51A2B',
    nodeFill: isDark ? '#242F49' : '#FFFFFF',
    nodeActiveFill: isDark ? '#541A2E' : '#FFF3EE',
    nodeStroke: isDark ? '#384358' : '#CFC8CA',
    nodeActiveStroke: isDark ? '#FFA586' : '#B51A2B',
    textPrimary: isDark ? '#FFF8F5' : '#161E2F',
    textSecondary: isDark ? '#C8D0DF' : '#384358',
    textMuted: isDark ? '#9BA5B8' : '#5A657A',
    wireIdle: isDark ? '#384358' : '#C8C1C3',
    wireActive: isDark ? '#FFA586' : '#B51A2B',
    accentSoft: isDark ? '#FFA586' : '#B51A2B',
  };

  const wireStroke = (related: ArchNodeId[]) =>
    related.includes(activeNode) ? colors.wireActive : colors.wireIdle;

  const wireWidth = (related: ArchNodeId[]) =>
    related.includes(activeNode) ? 2.2 : 1.5;

  const arrowMarker = (related: ArchNodeId[]) =>
    related.includes(activeNode) ? 'url(#arch-arrow-active)' : 'url(#arch-arrow-idle)';

  const detail = NODE_DETAILS[activeNode];

  return (
    <div className="w-full rounded-xl border border-[#E4DDDC] dark:border-[#384358] bg-white dark:bg-[#242F49]/85 dark:backdrop-blur-md overflow-hidden">
      {/* Top interactive stage selector strip (keeps mobile & keyboard navigation effortless) */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[#E4DDDC] dark:border-[#384358] flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#384358] dark:text-[#C8D0DF] flex items-center gap-2">
          <span className="font-medium text-[#161E2F] dark:text-[#FFF8F5]">
            System Blueprint
          </span>
          <span aria-hidden="true">·</span>
          <span>Hover or click any block in the diagram to trace data flow</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              ['inputs', '01 Inputs'],
              ['fix', '02 Fix Engine'],
              ['proxy', '03 Proxy'],
              ['router', '04 Router'],
              ['outputs', '05 Output'],
            ] as Array<[ArchNodeId, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveNode(id)}
              className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeNode === id
                  ? 'bg-[#FFA586]/25 text-[#B51A2B] dark:bg-[#541A2E] dark:text-[#FFA586]'
                  : 'text-[#384358] hover:text-[#161E2F] dark:text-[#C8D0DF] dark:hover:text-[#FFF8F5]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Precision SVG Architecture Diagram */}
      <div className="w-full overflow-x-auto px-3 sm:px-6 py-5 sm:py-7">
        <svg
          viewBox="0 0 1320 436"
          className="w-full min-w-[820px] h-auto block select-none"
          role="img"
          aria-label="TransFlowstudio workflow architecture diagram showing client inputs, sentence fix engine, isolated Express server proxy, OpenRouter free model router with failover loop, and local browser outputs"
        >
          <defs>
            <marker
              id="arch-arrow-idle"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke={colors.wireIdle}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
            <marker
              id="arch-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke={colors.wireActive}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
            <pattern
              id="arch-dot-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="12"
                cy="12"
                r="0.9"
                fill={isDark ? 'rgba(255, 165, 134, 0.14)' : 'rgba(56, 67, 88, 0.14)'}
              />
            </pattern>
          </defs>

          {/* Subtle Blueprint Dot Grid Backdrop */}
          <rect
            x="0"
            y="0"
            width="1320"
            height="436"
            rx="12"
            fill={colors.canvasBg}
          />
          <rect
            x="0"
            y="0"
            width="1320"
            height="436"
            rx="12"
            fill="url(#arch-dot-grid)"
          />

          {/* ================= ZONE 1: CLIENT BROWSER ================= */}
          <rect
            x="18"
            y="18"
            width="382"
            height="400"
            rx="14"
            fill={colors.zoneFill}
            stroke={colors.zoneStroke}
            strokeWidth="1.25"
            strokeDasharray="6 5"
          />
          <text
            x="38"
            y="46"
            fill={colors.textMuted}
            fontSize="12"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            01 · Client Studio (Browser)
          </text>

          {/* ================= ZONE 2: ISOLATED SERVER GATEWAY ================= */}
          <rect
            x="444"
            y="18"
            width="454"
            height="400"
            rx="14"
            fill={colors.serverZoneFill}
            stroke={colors.serverZoneStroke}
            strokeWidth="1.35"
            strokeDasharray="6 5"
          />
          <text
            x="464"
            y="46"
            fill={colors.accentSoft}
            fontSize="12"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            02 · Isolated Server Gateway
          </text>
          <text
            x="878"
            y="46"
            textAnchor="end"
            fill={colors.textMuted}
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            Server-Only Secrets
          </text>

          {/* ================= ZONE 3: OUTPUT & LOCAL VAULT ================= */}
          <rect
            x="942"
            y="18"
            width="360"
            height="400"
            rx="14"
            fill={colors.zoneFill}
            stroke={colors.zoneStroke}
            strokeWidth="1.25"
            strokeDasharray="6 5"
          />
          <text
            x="962"
            y="46"
            fill={colors.textMuted}
            fontSize="12"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            03 · Structured Output &amp; Vault
          </text>

          {/* ================= CONNECTING VECTOR FLOW PATHS ================= */}
          {/* Inputs -> Fix Engine fan-in */}
          <path
            d="M 184 114 C 208 114, 206 184, 232 184"
            fill="none"
            stroke={wireStroke(['inputs', 'fix'])}
            strokeWidth={wireWidth(['inputs', 'fix'])}
            markerEnd={arrowMarker(['inputs', 'fix'])}
          />
          <path
            d="M 184 210 L 232 210"
            fill="none"
            stroke={wireStroke(['inputs', 'fix'])}
            strokeWidth={wireWidth(['inputs', 'fix'])}
            markerEnd={arrowMarker(['inputs', 'fix'])}
          />
          <path
            d="M 184 306 C 208 306, 206 236, 232 236"
            fill="none"
            stroke={wireStroke(['inputs', 'fix'])}
            strokeWidth={wireWidth(['inputs', 'fix'])}
            markerEnd={arrowMarker(['inputs', 'fix'])}
          />

          {/* Fix Engine Undo feedback loop */}
          <path
            d="M 342 276 C 342 326, 272 326, 272 280"
            fill="none"
            stroke={wireStroke(['fix'])}
            strokeWidth={wireWidth(['fix'])}
            strokeDasharray="4 4"
            markerEnd={arrowMarker(['fix'])}
          />
          <text
            x="307"
            y="344"
            textAnchor="middle"
            fill={activeNode === 'fix' ? colors.accentSoft : colors.textMuted}
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            1-Click Undo
          </text>

          {/* Browser -> Server Proxy main pipeline */}
          <path
            d="M 380 210 L 464 210"
            fill="none"
            stroke={wireStroke(['fix', 'proxy'])}
            strokeWidth={wireWidth(['fix', 'proxy'])}
            markerEnd={arrowMarker(['fix', 'proxy'])}
          />
          <text
            x="422"
            y="196"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
          >
            HTTPS
          </text>

          {/* Express Proxy -> Free Model Router */}
          <path
            d="M 652 210 L 698 210"
            fill="none"
            stroke={wireStroke(['proxy', 'router'])}
            strokeWidth={wireWidth(['proxy', 'router'])}
            markerEnd={arrowMarker(['proxy', 'router'])}
          />

          {/* Router Automatic Failover Loop */}
          <path
            d="M 832 284 C 832 346, 742 346, 742 288"
            fill="none"
            stroke={wireStroke(['router'])}
            strokeWidth={wireWidth(['router'])}
            strokeDasharray="4 4"
            markerEnd={arrowMarker(['router'])}
          />
          <text
            x="787"
            y="366"
            textAnchor="middle"
            fill={activeNode === 'router' ? colors.accentSoft : colors.textMuted}
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            429 / 503 Retry → openrouter/free
          </text>

          {/* Live Catalog Sync Arc above Router */}
          <path
            d="M 742 136 C 742 94, 832 94, 832 132"
            fill="none"
            stroke={wireStroke(['router'])}
            strokeWidth={wireWidth(['router'])}
            strokeDasharray="3 4"
            markerEnd={arrowMarker(['router'])}
          />
          <text
            x="787"
            y="88"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            Live Free Catalog (10m TTL)
          </text>

          {/* Router -> Outputs fan-out */}
          <path
            d="M 874 210 C 918 210, 916 116, 966 116"
            fill="none"
            stroke={wireStroke(['router', 'outputs'])}
            strokeWidth={wireWidth(['router', 'outputs'])}
            markerEnd={arrowMarker(['router', 'outputs'])}
          />
          <path
            d="M 874 210 L 966 210"
            fill="none"
            stroke={wireStroke(['router', 'outputs'])}
            strokeWidth={wireWidth(['router', 'outputs'])}
            markerEnd={arrowMarker(['router', 'outputs'])}
          />
          <path
            d="M 874 210 C 918 210, 916 304, 966 304"
            fill="none"
            stroke={wireStroke(['router', 'outputs'])}
            strokeWidth={wireWidth(['router', 'outputs'])}
            markerEnd={arrowMarker(['router', 'outputs'])}
          />

          {/* ================= INTERACTIVE ARCHITECTURAL NODES ================= */}

          {/* GROUP 1: INPUT NODES */}
          <g
            onMouseEnter={() => setActiveNode('inputs')}
            onClick={() => setActiveNode('inputs')}
            className="cursor-pointer"
          >
            {/* Text & Paste */}
            <rect
              x="36"
              y="82"
              width="148"
              height="64"
              rx="10"
              fill={activeNode === 'inputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'inputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'inputs' ? 1.8 : 1.25}
            />
            <text
              x="52"
              y="109"
              fill={colors.textPrimary}
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Text &amp; Paste
            </text>
            <text
              x="52"
              y="128"
              fill={colors.textMuted}
              fontSize="10.5"
              fontFamily="DM Sans, sans-serif"
            >
              42 languages · Auto
            </text>

            {/* Voice Dictation */}
            <rect
              x="36"
              y="178"
              width="148"
              height="64"
              rx="10"
              fill={activeNode === 'inputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'inputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'inputs' ? 1.8 : 1.25}
            />
            <text
              x="52"
              y="205"
              fill={colors.textPrimary}
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Voice Dictation
            </text>
            <text
              x="52"
              y="224"
              fill={colors.textMuted}
              fontSize="10.5"
              fontFamily="DM Sans, sans-serif"
            >
              Browser Speech API
            </text>

            {/* File Import */}
            <rect
              x="36"
              y="274"
              width="148"
              height="64"
              rx="10"
              fill={activeNode === 'inputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'inputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'inputs' ? 1.8 : 1.25}
            />
            <text
              x="52"
              y="301"
              fill={colors.textPrimary}
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              File Import
            </text>
            <text
              x="52"
              y="320"
              fill={colors.textMuted}
              fontSize="10.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              .txt .md .csv .srt
            </text>
          </g>

          {/* GROUP 2: SENTENCE FIX ENGINE */}
          <g
            onMouseEnter={() => setActiveNode('fix')}
            onClick={() => setActiveNode('fix')}
            className="cursor-pointer"
          >
            <rect
              x="234"
              y="144"
              width="146"
              height="132"
              rx="12"
              fill={activeNode === 'fix' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'fix' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'fix' ? 2 : 1.25}
            />
            <text
              x="307"
              y="174"
              textAnchor="middle"
              fill={colors.accentSoft}
              fontSize="10.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              PRE-PROCESS
            </text>
            <text
              x="307"
              y="200"
              textAnchor="middle"
              fill={colors.textPrimary}
              fontSize="13.5"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Fix Engine
            </text>
            <text
              x="307"
              y="223"
              textAnchor="middle"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              Grammar &amp; Spelling
            </text>
            <text
              x="307"
              y="243"
              textAnchor="middle"
              fill={colors.textMuted}
              fontSize="10.5"
              fontFamily="DM Sans, sans-serif"
            >
              RTL &amp; Word Count
            </text>
          </g>

          {/* GROUP 3: EXPRESS SERVER PROXY */}
          <g
            onMouseEnter={() => setActiveNode('proxy')}
            onClick={() => setActiveNode('proxy')}
            className="cursor-pointer"
          >
            <rect
              x="466"
              y="136"
              width="186"
              height="148"
              rx="12"
              fill={activeNode === 'proxy' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'proxy' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'proxy' ? 2 : 1.25}
            />
            <text
              x="484"
              y="163"
              fill={colors.accentSoft}
              fontSize="10.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              API GUARD
            </text>
            <text
              x="484"
              y="188"
              fill={colors.textPrimary}
              fontSize="14"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Express Proxy
            </text>
            <line
              x1="484"
              y1="201"
              x2="634"
              y2="201"
              stroke={colors.zoneStroke}
              strokeWidth="1"
            />
            <text
              x="484"
              y="222"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              • 15,000-char validator
            </text>
            <text
              x="484"
              y="242"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              • 40 req/min rate guard
            </text>
            <text
              x="484"
              y="262"
              fill={colors.textMuted}
              fontSize="10.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              OPENROUTER_API_KEY
            </text>
          </g>

          {/* GROUP 4: OPENROUTER FREE MODEL ROUTER */}
          <g
            onMouseEnter={() => setActiveNode('router')}
            onClick={() => setActiveNode('router')}
            className="cursor-pointer"
          >
            <rect
              x="700"
              y="136"
              width="174"
              height="148"
              rx="12"
              fill={activeNode === 'router' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'router' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'router' ? 2 : 1.25}
            />
            <text
              x="718"
              y="163"
              fill={colors.accentSoft}
              fontSize="10.5"
              fontFamily="IBM Plex Mono, monospace"
            >
              FREE-ONLY POOL
            </text>
            <text
              x="718"
              y="188"
              fill={colors.textPrimary}
              fontSize="14"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Model Router
            </text>
            <line
              x1="718"
              y1="201"
              x2="856"
              y2="201"
              stroke={colors.zoneStroke}
              strokeWidth="1"
            />
            <text
              x="718"
              y="222"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              • Zero-cost allowlist
            </text>
            <text
              x="718"
              y="242"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              • Structured JSON out
            </text>
            <text
              x="718"
              y="262"
              fill={colors.textSecondary}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              • Think-block cleaner
            </text>
          </g>

          {/* GROUP 5: OUTPUT & LOCAL VAULT DESTINATIONS */}
          <g
            onMouseEnter={() => setActiveNode('outputs')}
            onClick={() => setActiveNode('outputs')}
            className="cursor-pointer"
          >
            {/* Split Studio Output */}
            <rect
              x="968"
              y="78"
              width="312"
              height="74"
              rx="10"
              fill={activeNode === 'outputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'outputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'outputs' ? 1.8 : 1.25}
            />
            <text
              x="986"
              y="108"
              fill={colors.textPrimary}
              fontSize="13"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Split Studio Output
            </text>
            <text
              x="986"
              y="130"
              fill={colors.textMuted}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              Translation · RTL · Pronunciation · Audio
            </text>

            {/* Speech & Export */}
            <rect
              x="968"
              y="173"
              width="312"
              height="74"
              rx="10"
              fill={activeNode === 'outputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'outputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'outputs' ? 1.8 : 1.25}
            />
            <text
              x="986"
              y="203"
              fill={colors.textPrimary}
              fontSize="13"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Speech &amp; File Export
            </text>
            <text
              x="986"
              y="225"
              fill={colors.textMuted}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              Target-Locale Audio TTS · Copy · .txt Download
            </text>

            {/* Local Vault */}
            <rect
              x="968"
              y="268"
              width="312"
              height="74"
              rx="10"
              fill={activeNode === 'outputs' ? colors.nodeActiveFill : colors.nodeFill}
              stroke={activeNode === 'outputs' ? colors.nodeActiveStroke : colors.nodeStroke}
              strokeWidth={activeNode === 'outputs' ? 1.8 : 1.25}
            />
            <text
              x="986"
              y="298"
              fill={colors.textPrimary}
              fontSize="13"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Private Local Vault
            </text>
            <text
              x="986"
              y="320"
              fill={colors.textMuted}
              fontSize="11"
              fontFamily="DM Sans, sans-serif"
            >
              Searchable History · Bookmarks · CSV Export
            </text>
          </g>

          {/* Bottom footer caption inside Zone 3 */}
          <text
            x="1124"
            y="386"
            textAnchor="middle"
            fill={colors.textMuted}
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            Zero Third-Party Tracking · Browser-Local Archive
          </text>
        </svg>
      </div>

      {/* Selected Component Readout Bar */}
      <div className="px-5 sm:px-6 py-4 border-t border-[#E4DDDC] dark:border-[#384358] bg-[#FAF7F6]/90 dark:bg-[#161E2F]/90 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#384358] dark:text-[#C8D0DF]">
            <span className="font-display font-semibold text-sm text-[#161E2F] dark:text-[#FFF8F5]">
              {detail.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{detail.layer}</span>
          </div>
          <p className="text-sm text-[#384358] dark:text-[#C8D0DF] leading-relaxed">
            {detail.summary}
          </p>
        </div>
        <span className="font-mono text-xs text-[#B51A2B] dark:text-[#FFA586] whitespace-nowrap shrink-0">
          {detail.route}
        </span>
      </div>
    </div>
  );
}
