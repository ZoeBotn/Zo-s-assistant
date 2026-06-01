import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Mic, MicOff, Volume2, VolumeX, User, Bot, Sparkles, Phone, Mail, Linkedin, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceVisualizer } from './components/VoiceVisualizer';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CV_CONTENT = `
PROFIL
Zoé BOUTON
Paris, France.
+33 6.48.42.41.93
zoe.bouton@gmail.com
LinkedIn: https://www.linkedin.com/in/zoe-bouton/

Étudiante en Master Marketing Digital, je recherche un VIE ou un CDI au sein d’une entreprise internationale à partir de septembre 2026. Passionnée par le développement commercial et la stratégie marketing terrain, je souhaite rejoindre un Graduate Programme pour construire une vision globale du business et contribuer à la croissance de marques inspirantes à dimension internationale

FORMATION : 
ESCE INTERNATIONAL BUSINESS SCHOOL
Programme Grande École | Paris, France
Master avec une double spécialisation en Marketing Digital International & Marketing Grande Consommation
2021 - 2026

ASIA PACIFIC UNIVERSITY (APU), MALAYSIE
Programme d’échange international | Kuala Lumpur, Malaysia Fev 2025 - Jul 2025 

BI NORWEGIAN BUSINESS SCHOOL - NORVÈGE
Programme d’échange international | Oslo, Norvège Jan 2023 - Juin 2023

EXPÉRIENCE PROFESSIONNELLE 
CRM PROJECT LEADER - RAKUTEN FRANCE
Sep 2025 - Sep 2026
Paris, France | Alternance
Pilotage du projet de migration CRM de Salesforce vers Batch, en assurant la continuité des processus et des automatisations
Conception, paramétrage et gestion de plus de 80 campagnes automatisées sur l’ensemble du cycle de vie client Optimisation des campagnes en lien avec les enjeux de ciblage, de personnalisation et de performance Coordination avec les équipes internes (CRM, marketing, technique) pour le déploiement des campagnes
Suivi et analyse des performances (engagement, délivrabilité) et mise en place d’actions d’amélioration continue Veille et application des bonnes pratiques CRM afin d’optimiser l’expérience client

PROJECT LEADER - HOMEEXCHANGE Août 2023 - Déc 2023 Paris, France | Stage
Assistance au Project Manager dans la gestion quotidienne des projets de l'équipe Service Membres
Amélioration de l'efficacité de l'équipe par la recherche de nouveaux outils, l'optimisation des processus et la mise en place de bonnes pratiques
Participation à la mise en œuvre, au suivi et à l’analyse des projets visant l’autonomie et la satisfaction des membres Communication interne sur les projets en cours et analyse des résultats de performance
Réponse aux demandes des membres par email et accompagnement avant, pendant et après leurs échanges

CHARGÉE DE RELATION CLIENT - HOMEEXCHANGE
Juin 2022 - Sep 2022
Paris, France | Stage
Prise en charge des demandes des membres par email, avec un souci constant de clarté, d’efficacité et de satisfaction Accompagnement des membres dans l’utilisation de la plateforme et dans leurs démarches
Aide à la recherche et à l’organisation d’échanges de logements, avec un suivi personnalisé
Gestion des annulations et des réclamations, en maintenant une relation client de qualité

HARD SKILLS
Microsoft Office Suite Contentsquare (certifiée) Data Analysis (certifiée), Canva / Notion Zendesk / Hubspot SalesForce / Batch

LANGUES
Français : langue maternelle
Anglais : courant (C1)
Allemand : Intermédiaire (B2)
Malais : Notions

SOFT SKILLS
Rigueur et souci du détail Capacité d'adaptation Proactivité
Force de proposition Esprit d'équipe

CENTRES D'INTÉRÊT
Sport : Natation en compétition (10 ans), Sauvetage aquatique (4 ans)
Musique : Flûte traversière (8 ans), Guitare (2 ans) Immersion culturelle : Norvège, Allemagne, Malaisie (6 mois chacun)
ASSOCIATION
Responsable Évenementiel - Association Furious
Co-fondation de l'association et direction du pôle événementiel Organisation d'événements de sports extrêmes et d'activités originales
Conduite des entretiens de recrutement et on-boarding
`;

const TRANSLATIONS = {
  fr: {
    assistantName: "L'Assistant de Zoé",
    bilingualAgent: "Agent Bilingue",
    active: "Actif",
    offline: "Hors ligne",
    welcomeTitle: "Je suis l'assistante de Zoé,",
    welcomeSubtitle: "comment puis-je vous aider ?",
    welcomeDesc: "Posez-moi vos questions sur le parcours et les compétences de Zoé.",
    transcriptPlaceholder: "La transcription apparaîtra ici...",
    startAssistant: "Parler à l'assistant de Zoé",
    stopAssistant: "Arrêter l'assistant",
    bilingualBadge: "Agent Bilingue FR/EN",
    profileTitle: "Profil de Zoé",
    profileDesc: "Étudiante en Master Marketing Digital à l'ESCE, passionnée par l'international. Forte d'expériences chez Rakuten et HomeExchange, elle combine vision stratégique et créativité.",
    call: "Appel",
    email: "Email",
    linkedin: "LinkedIn",
    location: "Paris",
    france: "France",
    you: "Vous",
    assistant: "Assistante",
    generatingAvatar: "Génération de l'avatar...",
  },
  en: {
    assistantName: "Zoé's Assistant",
    bilingualAgent: "Bilingual Agent",
    active: "Active",
    offline: "Offline",
    welcomeTitle: "I am Zoé's assistant,",
    welcomeSubtitle: "how can I help you?",
    welcomeDesc: "Ask me questions about Zoé's background and skills.",
    transcriptPlaceholder: "Transcription will appear here...",
    startAssistant: "Talk to Zoé's assistant",
    stopAssistant: "Stop Assistant",
    bilingualBadge: "Bilingual Agent EN/FR",
    profileTitle: "Zoé's Profile",
    profileDesc: "Master's student in Digital Marketing at ESCE, passionate about international business. With experience at Rakuten and HomeExchange, she combines strategic vision and creativity.",
    call: "Call",
    email: "Email",
    linkedin: "LinkedIn",
    location: "Paris",
    france: "France",
    you: "You",
    assistant: "Assistant",
    generatingAvatar: "Generating avatar...",
  }
};

const SYSTEM_INSTRUCTION = (lang: 'fr' | 'en') => `You are Zoé's assistant, a bilingual (French and English) voice assistant. You are dynamic, professional, and helpful. You have a warm, dynamic female voice.
You are helping people learn about Zoé Bouton based on her CV.
CV Information:
${CV_CONTENT}
The user's preferred language is ${lang === 'fr' ? 'French' : 'English'}. 
Introduce yourself exactly as: ${lang === 'fr' ? '"Je suis l\'assistante de Zoé, comment puis-je vous aider ?"' : '"I am Zoé\'s assistant, how can I help you?"'}.
Always start the conversation with this introduction in the preferred language.
Be concise, engaging, and professional. Answer questions accurately based on the provided CV. If you don't know something, say you don't have that information.
You speak both French and English fluently. Switch naturally based on the user's language if they change it during the conversation.`;

export default function App() {
  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const t = TRANSLATIONS[lang];
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'assistant', text: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0));
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  useEffect(() => {
    const generateAvatar = async () => {
      try {
        setIsGeneratingAvatar(true);
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          setAvatarUrl("https://picsum.photos/seed/zoe-avatar/400/400");
          return;
        }

        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: "A realistic 3D Pixar-style character of a warm and professional young woman with light chestnut hair styled with a middle part, smooth straight hair, brown-green eyes, wearing elegant glasses, with a friendly smile, looking at the camera, soft studio lighting, high detail, 4k, professional portrait." }],
          },
        });
        
        if (response.candidates?.[0]?.content?.parts) {
          for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              setAvatarUrl(`data:image/png;base64,${part.inlineData.data}`);
              return;
            }
          }
        }
        
        // If no image part found
        setAvatarUrl("https://picsum.photos/seed/zoe-avatar/400/400");
      } catch (err: any) {
        // Handle quota exceeded or other API errors gracefully
        if (err.message?.includes('429') || err.status === 429) {
          console.warn("Avatar generation quota exceeded, using fallback image.");
        } else {
          console.error("Failed to generate avatar:", err);
        }
        // Fallback to a nice placeholder
        setAvatarUrl("https://picsum.photos/seed/zoe-avatar/400/400");
      } finally {
        setIsGeneratingAvatar(false);
      }
    };

    generateAvatar();
  }, []);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const isConnectedRef = useRef(false);
  const nextPlayTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const startSession = async () => {
    try {
      setStatus('connecting');
      setError(null);
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key is missing");

      const ai = new GoogleGenAI({ apiKey });
      
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      await audioCtx.resume();
      audioContextRef.current = audioCtx;
      
      // Use the highly optimized gemini-3.1-flash-live-preview model for real-time gapless voice
      const sessionPromise = ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: SYSTEM_INSTRUCTION(lang),
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            isConnectedRef.current = true;
            setStatus('connected');
          },
          onmessage: async (message: any) => {
            console.log("Message received:", message);
            
            // Handle Audio Output
            const parts = message.serverContent?.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData) {
                const audioData = base64ToUint8Array(part.inlineData.data);
                const pcmData = getInt16PCM(audioData);
                playAudioChunk(pcmData);
              }
            }

            // Robust Transcription Handling
            const updateTranscriptEntry = (role: 'user' | 'assistant', text: string) => {
              setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last && last.role === role) {
                  if (last.text.endsWith(text)) return prev;
                  return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                }
                return [...prev, { role, text }];
              });
            };

            const assistantText = parts.filter((p: any) => p.text).map((p: any) => p.text).join("");
            if (assistantText) updateTranscriptEntry('assistant', assistantText);

            const userContent = message.serverContent?.userContent || (message as any).userContent;
            const userText = userContent?.parts?.filter((p: any) => p.text).map((p: any) => p.text).join("");
            if (userText) updateTranscriptEntry('user', userText);

            if (message.serverContent?.interrupted) {
              activeSourcesRef.current.forEach(src => {
                try {
                  src.stop();
                } catch (e) {
                  // already stopped or not started
                }
              });
              activeSourcesRef.current = [];
              nextPlayTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onclose: () => {
            stopSession();
            setStatus('idle');
          },
          onerror: (err: any) => {
            console.error("Live API Error:", err);
            let userMessage = "Erreur : Connexion perdue";
            if (err.message?.includes('429') || err.status === 429) {
              userMessage = "L'assistant est actuellement très sollicité (limite de quota atteinte). Veuillez réessayer dans quelques instants.";
            } else if (err.message) {
              userMessage = "Erreur : " + err.message;
            }
            setError(userMessage);
            setStatus('error');
            stopSession();
          }
        }
      });

      const session = await sessionPromise;
      sessionRef.current = session;
      
      await startMicrophone();
      
      // Use the modern "audio" streaming input API field as required by the Live API Rules
      session.sendRealtimeInput({
        audio: { data: "", mimeType: 'audio/pcm;rate=16000' }
      });

    } catch (err: any) {
      console.error("Failed to connect:", err);
      setError("Erreur : " + (err.message || "Vérifiez votre micro"));
      setStatus('error');
    }
  };

  const startMicrophone = async () => {
    try {
      // Configure hardware echo cancellation, noise suppression, and auto gain control
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      
      if (!audioContextRef.current) return;
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      processor.onaudioprocess = (e) => {
        analyser.getByteFrequencyData(dataArray);
        setAudioData(new Uint8Array(dataArray));

        if (sessionRef.current && isConnectedRef.current) {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmData = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
          }
          
          const base64Data = uint8ArrayToBase64(new Uint8Array(pcmData.buffer));
          
          // Use the modern API "audio" envelope instead of deprecated "media"
          sessionRef.current.sendRealtimeInput({
            audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        }
      };

      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(audioContextRef.current.destination);
      processorRef.current = processor;
      setIsListening(true);
    } catch (err) {
      console.error("Mic error:", err);
      setError("Accès au microphone refusé ou erreur technique.");
      setIsListening(false);
    }
  };

  const stopSession = () => {
    setIsConnected(false);
    isConnectedRef.current = false;
    setIsListening(false);
    setIsSpeaking(false);
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }

    // Stop and clear all scheduled Web Audio nodes
    activeSourcesRef.current.forEach(src => {
      try {
        src.stop();
      } catch (e) {
        // already stopped
      }
    });
    activeSourcesRef.current = [];
    nextPlayTimeRef.current = 0;

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  // Gapless sequential playback scheduler using target sampleRate 24000
  const playAudioChunk = (pcmData: Int16Array) => {
    if (!audioContextRef.current) return;
    const audioCtx = audioContextRef.current;

    // Use exact native 24000Hz mono output rate of gemini-3.1-flash-live-preview
    const sampleRate = 24000;
    const audioBuffer = audioCtx.createBuffer(1, pcmData.length, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < pcmData.length; i++) {
      channelData[i] = pcmData[i] / 32768.0;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);

    // Filter finished nodes to prevent unbounded memory growth
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
      if (activeSourcesRef.current.length === 0) {
        setIsSpeaking(false);
      }
    };

    // Continuous timeline scheduling
    const currentTime = audioCtx.currentTime;
    let startTime = nextPlayTimeRef.current;

    // Direct offset lookahead buffer (50ms) to bypass network/main thread jitter
    if (startTime < currentTime) {
      startTime = currentTime + 0.05;
    }

    source.start(startTime);
    nextPlayTimeRef.current = startTime + audioBuffer.duration;
    setIsSpeaking(true);
  };

  const base64ToUint8Array = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Safe boundary aligned PCM Int16 decoder
  const getInt16PCM = (uint8Array: Uint8Array): Int16Array => {
    const byteOffset = uint8Array.byteOffset;
    const byteLength = uint8Array.byteLength;
    if (byteOffset % 2 === 0) {
      return new Int16Array(uint8Array.buffer, byteOffset, byteLength / 2);
    }
    const alignedBuffer = new ArrayBuffer(byteLength);
    new Uint8Array(alignedBuffer).set(uint8Array);
    return new Int16Array(alignedBuffer);
  };

  const uint8ArrayToBase64 = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#3A3A2E] font-sans selection:bg-[#5A5A40]/10">
      {/* Header */}
      <header className="p-4 md:p-6 flex justify-between items-center max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center shadow-md shadow-[#5A5A40]/10">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif italic font-semibold text-xl tracking-tight">{t.assistantName}</h1>
            <p className="text-[10px] text-[#5A5A40]/60 font-bold uppercase tracking-[0.2em]">{t.bilingualAgent}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            className="px-3 py-1.5 rounded-xl bg-white/50 border border-[#5A5A40]/10 text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] hover:bg-white transition-all flex items-center gap-2"
          >
            <span className={cn(lang === 'fr' ? "text-[#5A5A40]" : "text-[#5A5A40]/30")}>FR</span>
            <div className="w-px h-2 bg-[#5A5A40]/20" />
            <span className={cn(lang === 'en' ? "text-[#5A5A40]" : "text-[#5A5A40]/30")}>EN</span>
          </button>

          <div className={cn(
            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-500",
            isConnected ? "bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20" : "bg-slate-100 text-slate-500 border border-slate-200"
          )}>
            <div className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-[#5A5A40] animate-pulse" : "bg-slate-400")} />
            {status === 'connecting' ? 'Connexion...' : isConnected ? t.active : t.offline}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-8">
        {/* Top Section: Avatar & Welcome Mention */}
        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 bg-white/40 backdrop-blur-md p-6 md:p-8 rounded-[3rem] border border-white/60 shadow-lg shadow-[#5A5A40]/5">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-32 h-32 md:w-40 md:h-40 bg-white rounded-full overflow-hidden shadow-xl shadow-[#5A5A40]/10 border-4 border-white flex-shrink-0"
          >
            {isGeneratingAvatar ? (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                <div className="w-6 h-6 border-2 border-[#5A5A40]/20 border-t-[#5A5A40] rounded-full animate-spin" />
              </div>
            ) : avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt="Avatar Zoé" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : null}
          </motion.div>

          <div className="text-center md:text-left space-y-2">
            <h2 className="text-2xl md:text-4xl font-serif italic font-medium tracking-tight leading-tight text-[#3A3A2E]">
              {t.welcomeTitle}
              <br />
              <span className="text-[#5A5A40]">{t.welcomeSubtitle}</span>
            </h2>
            <p className="text-[#5A5A40]/60 text-sm md:text-base font-light">
              {t.welcomeDesc}
            </p>
          </div>
        </div>

        {/* Middle Section: Interaction */}
        <div className="flex flex-col gap-8">
          {/* Interaction Area (Visualizer + Button) */}
          <div className="w-full flex flex-col gap-6">
            <div className="bg-white/60 backdrop-blur-md p-6 md:p-8 rounded-[2.5rem] shadow-xl shadow-[#5A5A40]/5 border border-white/80 flex flex-col items-center justify-center gap-6">
              {/* Visualizer Area */}
              <div className="w-full max-w-2xl">
                <VoiceVisualizer 
                  isSpeaking={isSpeaking} 
                  isListening={isListening} 
                  audioData={audioData}
                />
              </div>

              {/* Controls */}
              <div className="w-full flex justify-center">
                <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full">
                  {!isConnected ? (
                    <button
                      onClick={startSession}
                      className="w-full max-w-md py-4 bg-[#5A5A40] text-white rounded-full font-semibold text-lg shadow-lg shadow-[#5A5A40]/20 hover:bg-[#4A4A35] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3"
                    >
                      <Mic className="w-6 h-6" />
                      {t.startAssistant}
                    </button>
                  ) : (
                    <button
                      onClick={stopSession}
                      className="w-full max-w-md py-4 bg-white text-[#5A5A40] border border-[#5A5A40]/20 rounded-full font-semibold text-lg hover:bg-[#5A5A40]/5 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3"
                    >
                      <MicOff className="w-6 h-6" />
                      {t.stopAssistant}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm font-medium"
              >
                {error}
              </motion.div>
            )}
          </div>

          {/* Profile & Contact Block (Reverted to horizontal visual style) */}
          <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] border border-white/80 shadow-xl shadow-[#5A5A40]/5 p-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#5A5A40]/10 rounded-full flex items-center justify-center text-[#5A5A40]">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif italic text-2xl font-medium">{t.profileTitle}</h3>
                </div>
                <p className="text-[#5A5A40]/70 text-sm leading-relaxed font-light">
                  {t.profileDesc}
                </p>
              </div>
              
              <div className="w-px bg-[#5A5A40]/10 hidden md:block" />

              <div className="flex-1 grid grid-cols-2 gap-4">
                <ContactMiniItem icon={<Phone className="w-4 h-4" />} label={t.call} value="+33 6.48.42.41.93" href="tel:+33648424193" />
                <ContactMiniItem icon={<Mail className="w-4 h-4" />} label={t.email} value="zoe.bouton@gmail.com" href="mailto:zoe.bouton@gmail.com" />
                <ContactMiniItem icon={<Linkedin className="w-4 h-4" />} label={t.linkedin} value="zoe-bouton" href="https://www.linkedin.com/in/zoe-bouton/" />
                <ContactMiniItem icon={<MapPin className="w-4 h-4" />} label={t.location} value={t.france} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto p-6 md:p-8 text-center text-[#5A5A40]/40 text-xs font-medium uppercase tracking-widest">
        <p>© 2026 Zoé's Assistant • Gemini Live</p>
      </footer>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white/50 backdrop-blur-sm p-6 rounded-[2rem] border border-white/80 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-[#5A5A40]/5 text-[#5A5A40]">
        {icon}
      </div>
      <h3 className="font-serif italic font-semibold text-lg text-[#3A3A2E] mb-2">{title}</h3>
      <p className="text-[#5A5A40]/60 text-sm leading-relaxed font-light">{description}</p>
    </div>
  );
}

function ContactMiniItem({ icon, label, value, href }: { icon: React.ReactNode, label: string, value: string, href?: string }) {
  const content = (
    <div className="flex flex-col group">
      <div className="flex items-center gap-2 mb-1">
        <div className="text-[#5A5A40]/40 group-hover:text-[#5A5A40] transition-colors">
          {icon}
        </div>
        <span className="text-[9px] uppercase tracking-widest font-bold text-[#5A5A40]/40">{label}</span>
      </div>
      <span className="text-xs font-semibold text-[#3A3A2E] truncate">{value}</span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="hover:no-underline">
        {content}
      </a>
    );
  }

  return content;
}
