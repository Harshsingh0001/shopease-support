import React, { useState, useEffect } from "react";
import {
  Play,
  Square,
  Check,
  Sliders,
  X,
  Radio,
  RotateCcw,
} from "lucide-react";
import {
  VOICE_PRESETS,
  getStoredVoiceSettings,
  saveVoiceSettings,
  previewVoicePreset,
  previewCustomVoice,
  resolveVoiceForPreset,
  stopSpeech,
} from "../../utils/speechVoice";

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVoiceChanged?: (presetId: string) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  onVoiceChanged,
}) => {
  const [isPlayingSample, setIsPlayingSample] = useState<boolean>(false);
  const [detectedVoiceName, setDetectedVoiceName] = useState<string>("Detecting...");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Custom tuning controls
  const [customPitch, setCustomPitch] = useState<number>(1.15);
  const [customRate, setCustomRate] = useState<number>(1.0);
  const [isPlayingCustom, setIsPlayingCustom] = useState<boolean>(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      stopSpeech();
      setIsPlayingSample(false);
      setIsPlayingCustom(false);
      return;
    }

    const settings = getStoredVoiceSettings();
    setCustomPitch(settings.pitch);
    setCustomRate(settings.rate);

    // Resolve system voice
    const { voice } = resolveVoiceForPreset();
    if (voice) {
      setDetectedVoiceName(`${voice.name} (${voice.lang})`);
    } else {
      setDetectedVoiceName("Microsoft Heera / Indian Neural Voice");
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      const updateVoices = () => {
        const { voice: updatedVoice } = resolveVoiceForPreset();
        if (updatedVoice) {
          setDetectedVoiceName(`${updatedVoice.name} (${updatedVoice.lang})`);
        }
      };
      window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
      return () => {
        window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const indianPreset = VOICE_PRESETS[0];

  const handlePlaySample = () => {
    if (isPlayingSample) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      stopSpeech();
      setIsPlayingSample(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopSpeech();
    setIsPlayingCustom(false);
    setIsPlayingSample(true);

    try {
      const audio = new Audio('/audio/heera_indian_english.mp3');
      audioRef.current = audio;
      audio.onended = () => setIsPlayingSample(false);
      audio.onerror = () => {
        previewVoicePreset("biraa-indian", {
          onEnd: () => setIsPlayingSample(false),
          onError: () => setIsPlayingSample(false),
        });
      };
      audio.play().catch(() => {
        previewVoicePreset("biraa-indian", {
          onEnd: () => setIsPlayingSample(false),
          onError: () => setIsPlayingSample(false),
        });
      });
    } catch {
      previewVoicePreset("biraa-indian", {
        onEnd: () => setIsPlayingSample(false),
        onError: () => setIsPlayingSample(false),
      });
    }
  };

  const handleTestCustom = () => {
    if (isPlayingCustom) {
      stopSpeech();
      setIsPlayingCustom(false);
      return;
    }

    stopSpeech();
    setIsPlayingSample(false);
    setIsPlayingCustom(true);

    previewCustomVoice(null, customPitch, customRate, undefined, {
      onEnd: () => setIsPlayingCustom(false),
      onError: () => setIsPlayingCustom(false),
    });
  };

  const handleSaveCustom = () => {
    saveVoiceSettings({
      pitch: customPitch,
      rate: customRate,
    });
    onVoiceChanged?.("biraa-indian");
    stopSpeech();
    setIsPlayingCustom(false);
  };

  const handleReset = () => {
    setCustomPitch(1.15);
    setCustomRate(1.0);
    saveVoiceSettings({ pitch: 1.15, rate: 1.0 });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-amber-950/40 overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/25 text-lg font-bold">
              🇮🇳
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                Biraa Indian Voice
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Active & Locked
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Official Indian-accented customer specialist for ShopEase
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Active Voice Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 shadow-xl space-y-3.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-amber-400 animate-spin" /> System Default Voice
                </span>
                <h3 className="text-base font-black text-white mt-1">
                  Biraa Authentic Indian Voice
                </h3>
                <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800/80 text-amber-300 border border-slate-700/60 mt-1">
                  🇮🇳 Natural Indian English / Hindi • Warm Specialist
                </span>
              </div>
              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                <Check className="w-3.5 h-3.5" /> Locked
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950/40 p-3 rounded-xl border border-slate-800">
              "{indianPreset.sampleText}"
            </p>

            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
              <span>Hardware Voice: <strong className="text-slate-200">{detectedVoiceName}</strong></span>
            </div>

            <div className="pt-2">
              <button
                onClick={handlePlaySample}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 ${
                  isPlayingSample
                    ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30"
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30"
                }`}
              >
                {isPlayingSample ? (
                  <>
                    <Square className="w-4 h-4 fill-white" /> Stop Audio Sample
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-slate-950" /> Play Voice Sample
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tone & Speed Tuning */}
          <div className="border border-slate-800 rounded-xl bg-slate-900/60 overflow-hidden">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between p-3.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Fine-Tune Indian Tone & Speed
              </div>
              <span className="text-slate-400 font-normal normal-case">
                {showAdvanced ? "Hide ▲" : "Adjust Tone ▼"}
              </span>
            </button>

            {showAdvanced && (
              <div className="p-4 pt-1 space-y-4 border-t border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Pitch Slider */}
                  <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/60">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-slate-300">Tone Pitch</span>
                      <span className="text-xs font-bold text-amber-400">{customPitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.45"
                      step="0.05"
                      value={customPitch}
                      onChange={(e) => setCustomPitch(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                      <span>Deeper</span>
                      <span>Default (1.15x)</span>
                      <span>Higher</span>
                    </div>
                  </div>

                  {/* Rate Slider */}
                  <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/60">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-slate-300">Speed</span>
                      <span className="text-xs font-bold text-amber-400">{customRate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.25"
                      step="0.05"
                      value={customRate}
                      onChange={(e) => setCustomRate(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
                      <span>Slower</span>
                      <span>Normal (1.0x)</span>
                      <span>Faster</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleTestCustom}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
                    >
                      {isPlayingCustom ? "Stop" : "Test Tuned Voice"}
                    </button>

                    <button
                      onClick={handleSaveCustom}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                    >
                      Save Tone
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-800 bg-slate-900/90 text-xs text-slate-400">
          <span>Locked to Indian neural speech</span>
          <button
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="px-4 py-1.5 font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
