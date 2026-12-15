import React from "react";

const FlowArrow = ({ id, color = "#22d3ee" }) => (
  <defs>
    <marker id={id} markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
      <path d="M0,0 L8,3 L0,6 Z" fill={color} />
    </marker>
  </defs>
);

const FlowNode = ({ x, y, w, h, title, sub, stroke = "#22d3ee" }) => (
  <g>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx="18"
      fill="rgba(255,255,255,0.06)"
      stroke={stroke}
      strokeOpacity="0.55"
      strokeWidth="1.5"
    />
    <text x={x + w / 2} y={y + h / 2 - 8} textAnchor="middle" fill="#e2e8f0" fontSize="16" fontWeight="700">
      {title}
    </text>
    <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fill="#94a3b8" fontSize="12">
      {sub}
    </text>
  </g>
);

const FlowLink = ({ y1, y2, marker = "url(#flowArrow)" }) => (
  <line x1="480" y1={y1} x2="480" y2={y2} stroke="#67e8f9" strokeOpacity="0.7" strokeWidth="2" markerEnd={marker} />
);

export const AudioPipelineFlow = () => {
  const nodes = [
    ["User records / uploads audio", "Browser MediaRecorder or file input", "#f87171"],
    ["React UI + Firebase auth gate", "1 free feature use for guests", "#fb923c"],
    ["Gradio HTTP client", "upload → /call → SSE stream", "#facc15"],
    ["Hugging Face Space", "KavyaBansal/EmotionClassifier", "#34d399"],
    ["Audio decode + ASR", "librosa → Whisper transcription", "#22d3ee"],
    ["Text emotion models", "RoBERTa sentiment + DistilRoBERTa", "#60a5fa"],
    ["Acoustic features + fusion", "prosody/spectral cues + sarcasm logic", "#a78bfa"],
    ["Structured result → UI", "emotion, sarcasm flag, probabilities", "#f472b6"],
  ];

  return (
    <svg viewBox="0 0 980 800" className="w-full h-auto" role="img" aria-label="Audio emotion pipeline flowchart">
      <FlowArrow id="audioFlowArrow" color="#67e8f9" />
      {nodes.map(([title, sub, stroke], i) => {
        const y = 24 + i * 98;
        return (
          <g key={title}>
            {i > 0 && <FlowLink y1={y - 34} y2={y - 6} marker="url(#audioFlowArrow)" />}
            <FlowNode x={190} y={y} w={580} h={64} title={title} sub={sub} stroke={stroke} />
          </g>
        );
      })}
    </svg>
  );
};

export const TextPipelineFlow = () => {
  const nodes = [
    ["User enters text", "textarea in model modal", "#f87171"],
    ["React UI + auth gate", "same guest/login rule", "#fb923c"],
    ["Gradio HTTP client", "predict → optional audio upload", "#facc15"],
    ["HF Space model", "ToneRewriter · GrammarCheck · MoodEnhancer", "#34d399"],
    ["Result → UI", "rewritten text / corrections / mood + audio", "#f472b6"],
  ];

  return (
    <svg viewBox="0 0 980 560" className="w-full h-auto" role="img" aria-label="Text tool pipeline flowchart">
      <FlowArrow id="textFlowArrow" color="#c084fc" />
      {nodes.map(([title, sub, stroke], i) => {
        const y = 30 + i * 104;
        return (
          <g key={title}>
            {i > 0 && <FlowLink y1={y - 40} y2={y - 6} marker="url(#textFlowArrow)" />}
            <FlowNode x={190} y={y} w={580} h={64} title={title} sub={sub} stroke={stroke} />
          </g>
        );
      })}
    </svg>
  );
};
