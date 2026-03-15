import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Settings, Volume2, VolumeX, Brain, MessageSquare } from 'lucide-react';
import CharacterDisplay from '@/components/CharacterDisplay';
import SpeechBubble from '@/components/SpeechBubble';
import LevelBar from '@/components/LevelBar';
import FABMenu from '@/components/FABMenu';
import DailyRewardPopup from '@/components/DailyRewardPopup';
import DataOverlay from '@/components/DataOverlay';
import LeaderboardOverlay from '@/components/LeaderboardOverlay';
import SettingsMenu from '@/components/SettingsMenu';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useTTS } from '@/hooks/useTTS';
import { parseCSV, readFileAsText, fileToJSON } from '@/lib/fileParser';
import { CharacterState, FileData } from '@/types/app';

const AI_API_URL = 'http://localhost:1234/v1/chat/completions';

const Index = () => {
  const { progress, addPoints, showDailyReward, dismissDailyReward } = useUserProgress();
  const { isSpeaking, speak, stop, speakStreaming } = useTTS('female');

  const [characterState, setCharacterState] = useState<CharacterState>('idle');
  const [bubbleText, setBubbleText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [showData, setShowData] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await readFileAsText(file);
      const data = parseCSV(text, file.name);
      setFileData(data);
      setBubbleText(`📂 Loaded "${file.name}" — ${data.rows.length} rows. Ready to analyze!`);
      if (voiceEnabled) speak(`File loaded: ${file.name}. ${data.rows.length} rows ready for analysis.`);
    } catch {
      setBubbleText('❌ Could not read that file. Please try a CSV file.');
    }

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [speak, voiceEnabled]);

  const handleAnalyze = useCallback(async () => {
    if (!fileData) {
      setBubbleText('Please import a file first! Tap the + button to upload a CSV.');
      return;
    }

    setCharacterState('thinking');
    setBubbleText('');
    setIsStreaming(true);

    const jsonData = fileToJSON(fileData);

    try {
      const response = await fetch(AI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemma',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful data analyst AI. Analyze the data and provide insights. If the user writes in Arabic, respond in Egyptian Arabic slang. If in English, respond professionally. Be concise.',
            },
            {
              role: 'user',
              content: `Analyze this data and give me key insights and any issues:\n${JSON.stringify(jsonData.slice(0, 50))}`,
            },
          ],
          stream: true,
        }),
      });

      if (!response.ok || !response.body) throw new Error('AI API error');

      setCharacterState('speaking');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let sentenceBuffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ') || line.includes('[DONE]')) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullText += content;
              sentenceBuffer += content;
              setBubbleText(fullText);

              // Stream TTS sentence by sentence
              if (voiceEnabled && /[.!?،؟]/.test(content)) {
                speakStreaming(sentenceBuffer.trim());
                sentenceBuffer = '';
              }
            }
          } catch {}
        }
      }

      // Speak remaining buffer
      if (voiceEnabled && sentenceBuffer.trim()) {
        speakStreaming(sentenceBuffer.trim());
      }

      // Award points for analysis
      addPoints(20);
      setCharacterState('happy');
      setTimeout(() => setCharacterState('idle'), 2000);
    } catch (err) {
      console.error('AI error:', err);
      setCharacterState('idle');
      setBubbleText('⚠️ Could not reach the AI. Make sure your API is running and accessible.');
    } finally {
      setIsStreaming(false);
    }
  }, [fileData, addPoints, voiceEnabled, speakStreaming]);

  const handleWhatsApp = useCallback(() => {
    const text = encodeURIComponent(`AI Analysis Results:\n\n${bubbleText}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  }, [bubbleText]);

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-accent/5 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Top bar */}
      <header className="relative z-30 flex items-center justify-between px-4 py-3 safe-area-top">
        <LevelBar progress={progress} />
        <div className="flex items-center gap-2 ml-3">
          <button
            onClick={() => { voiceEnabled ? stop() : null; setVoiceEnabled(!voiceEnabled); }}
            className="w-10 h-10 glass rounded-xl flex items-center justify-center"
          >
            {voiceEnabled ? <Volume2 size={16} className="text-primary" /> : <VolumeX size={16} className="text-muted-foreground" />}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="w-10 h-10 glass rounded-xl flex items-center justify-center"
          >
            <Settings size={16} className="text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-20 flex flex-col items-center justify-center px-4 pt-4 pb-24 min-h-[calc(100vh-80px)]">
        {/* Speech Bubble */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <SpeechBubble text={bubbleText} state={characterState} isStreaming={isStreaming} />
        </motion.div>

        {/* Character */}
        <CharacterDisplay level={progress.level} state={characterState} />

        {/* Action buttons row */}
        <motion.div
          className="flex items-center gap-3 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <button
            onClick={handleAnalyze}
            className="glass rounded-xl px-5 py-3 flex items-center gap-2 glow-primary hover:bg-primary/10 transition-colors"
          >
            <Brain size={18} className="text-primary" />
            <span className="font-display text-sm font-semibold">Analyze</span>
          </button>

          {bubbleText && (
            <button
              onClick={handleWhatsApp}
              className="glass rounded-xl px-4 py-3 flex items-center gap-2 hover:bg-success/10 transition-colors"
            >
              <MessageSquare size={18} className="text-success" />
              <span className="text-sm font-medium">WhatsApp</span>
            </button>
          )}
        </motion.div>
      </main>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* FAB Menu */}
      <FABMenu
        onImportFile={handleImportFile}
        onViewDashboard={() => setShowData(true)}
        onLeaderboard={() => setShowLeaderboard(true)}
      />

      {/* Overlays */}
      <DataOverlay show={showData} data={fileData} onClose={() => setShowData(false)} />
      <LeaderboardOverlay show={showLeaderboard} onClose={() => setShowLeaderboard(false)} userPoints={progress.points} />
      <SettingsMenu show={showSettings} onClose={() => setShowSettings(false)} />
      <DailyRewardPopup show={showDailyReward} onDismiss={dismissDailyReward} />
    </div>
  );
};

export default Index;
