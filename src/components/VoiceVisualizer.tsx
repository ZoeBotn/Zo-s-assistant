import React, { useEffect, useRef } from 'react';

interface VoiceVisualizerProps {
  isSpeaking: boolean;
  isListening: boolean;
  audioData?: Uint8Array;
}

export const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({ isSpeaking, isListening, audioData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const barCount = 60;
      const barWidth = width / barCount;
      const centerY = height / 2;

      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      if (isSpeaking) {
        gradient.addColorStop(0, '#5A5A40');
        gradient.addColorStop(1, '#7A7A60');
      } else if (isListening) {
        gradient.addColorStop(0, '#B48C64');
        gradient.addColorStop(1, '#D4AC84');
      } else {
        gradient.addColorStop(0, '#E6E6E6');
        gradient.addColorStop(1, '#F5F5F5');
      }
      ctx.fillStyle = gradient;

      for (let i = 0; i < barCount; i++) {
        let amplitude = 4;
        if (audioData && audioData.length > 0) {
          const index = Math.floor((i / barCount) * audioData.length);
          amplitude = (audioData[index] / 255) * height * 0.9;
        } else if (isSpeaking || isListening) {
          amplitude = 8 + Math.sin(Date.now() / 200 + i) * 10 + Math.random() * 5;
        }

        const x = i * barWidth;
        const y = centerY - amplitude / 2;
        
        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, amplitude, 10);
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [isSpeaking, isListening, audioData]);

  return (
    <div className="w-full h-32 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-2xl border border-white/20 shadow-inner overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={128} 
        className="w-full h-full"
      />
    </div>
  );
};
