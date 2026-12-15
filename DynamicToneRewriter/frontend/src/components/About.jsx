import React from "react";
import SectionAura from "./SectionAura";
import { AudioPipelineFlow, TextPipelineFlow } from "./AboutFlowcharts";

const features = [
  {
    title: "Emotion Classifier",
    color: "text-red-300 border-red-400/30",
    body: "Records or uploads speech, transcribes it with Whisper, then fuses text-based emotion (RoBERTa/DISTILROBERTA) with acoustic cues to predict one of 8 emotions and flag sarcasm.",
  },
  {
    title: "Tone Rewriter",
    color: "text-amber-300 border-amber-400/30",
    body: "Listens to a user's speech, detects the emotion, and rewrites the message into a requested style such as motivational, professional, or casual.",
  },
  {
    title: "Mood Enhancer",
    color: "text-cyan-300 border-cyan-400/30",
    body: "Turns a rough or low-energy message into a more positive, supportive version, then reads it back aloud with generated speech.",
  },
  {
    title: "Grammar Check",
    color: "text-purple-300 border-purple-400/30",
    body: "Accepts text, audio, or recordings and returns corrected grammar with explanations so users can learn while they edit.",
  },
];

const systemMetrics = [
  { label: "Warm inference latency", value: "~1.0s", note: "measured on /predict_audio_fast" },
  { label: "Space warmup", value: "~1.7s", note: "measured on /warmup" },
  { label: "WAV endpoint success", value: "3/3", note: "live smoke test" },
  { label: "Supported emotions", value: "8", note: "neutral → sarcastic" },
  { label: "Fusion modalities", value: "2", note: "text + acoustic" },
  { label: "Guest free uses", value: "1", note: "then login required" },
];

const safeguards = [
  "Client-side audio is normalized to 16 kHz mono WAV before inference, so Whisper receives a consistent format.",
  "Sarcasm is only flagged when explicit keyword/context evidence crosses a threshold — neutral speech no longer flips to sarcastic.",
  "Guests get one free feature use; further use requires Firebase login.",
  "Warm Gradio clients are reused and Spaces are warmed on modal open to keep latency low.",
];

const About = () => {
  return (
    <section id="about" className="relative min-h-screen w-screen overflow-hidden bg-black/30 backdrop-blur-[1px] py-24">
      <SectionAura variant="cyan" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="glass-panel rounded-[2rem] p-8 md:p-12 text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Project overview</p>
          <h2 className="mt-3 text-4xl md:text-6xl font-extrabold futuristic-text-cyan">
            About Emotion Intelligence Suite
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-200/90">
            A multi-modal AI playground that understands how people speak, write, and feel.
            The suite combines speech recognition, transformer-based emotion classification,
            acoustic feature analysis, and large-language-model rewriting into one cinematic
            interface — with Firebase auth gating so guests get one free try before signing in.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <article key={feature.title} className={`glass-panel rounded-3xl border p-6 ${feature.color}`}>
              <h3 className="text-2xl font-bold">{feature.title}</h3>
              <p className="mt-3 text-slate-300/90">{feature.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="text-2xl font-bold futuristic-text-cyan mb-4">Audio emotion pipeline</h3>
            <AudioPipelineFlow />
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="text-2xl font-bold futuristic-text-purple mb-4">Text tool pipeline</h3>
            <TextPipelineFlow />
          </div>
        </div>

        <div className="mt-14">
          <h3 className="text-3xl font-extrabold futuristic-text mb-6">Live system metrics</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {systemMetrics.map((metric) => (
              <div key={metric.label} className="glass-panel rounded-2xl p-5">
                <div className="text-sm text-slate-400">{metric.label}</div>
                <div className="mt-2 text-3xl font-extrabold text-white">{metric.value}</div>
                <div className="mt-1 text-xs text-slate-400">{metric.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="text-2xl font-bold futuristic-text-cyan mb-3">Evaluation</h3>
            <p className="text-slate-300/90">
              Accuracy, precision, recall, and F1 are meaningful only against a labeled
              evaluation set. This suite reports verifiable system metrics above — latency,
              warmup time, endpoint reliability, supported emotions, and modalities — and the
              pipeline emits per-class probabilities so labeled accuracy can be computed later
              by comparing the argmax prediction to ground truth.
            </p>
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="text-2xl font-bold futuristic-text-purple mb-4">Safeguards</h3>
            <ul className="space-y-3 text-slate-300/90">
              {safeguards.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <div className="glass-panel rounded-3xl p-6">
            <h4 className="text-xl font-bold text-cyan-300">Frontend</h4>
            <p className="mt-2 text-slate-300/90">React 18 + Vite, Tailwind CSS, Framer Motion, React Three Fiber/Drei, Firebase Auth.</p>
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <h4 className="text-xl font-bold text-emerald-300">Inference</h4>
            <p className="mt-2 text-slate-300/90">Hugging Face Spaces running Gradio 5, Whisper ASR, RoBERTa sentiment, DistilRoBERTa emotion, and rule-based acoustic fusion.</p>
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <h4 className="text-xl font-bold text-fuchsia-300">Deployment</h4>
            <p className="mt-2 text-slate-300/90">Static Vite build on Vercel; public Gradio Spaces called directly from the browser with upload → call → SSE streaming.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
