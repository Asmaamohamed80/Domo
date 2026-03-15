import { motion, AnimatePresence } from 'framer-motion';
import { CharacterState, CharacterLevel } from '@/types/app';
import animeLevel1 from '@/assets/anime-level1.png';
import animeLevel2 from '@/assets/anime-level2.png';
import animeLevel3 from '@/assets/anime-level3.png';

const characterImages: Record<CharacterLevel, string> = {
  1: animeLevel1,
  2: animeLevel2,
  3: animeLevel3,
};

interface CharacterDisplayProps {
  level: CharacterLevel;
  state: CharacterState;
}

const stateAnimations: Record<CharacterState, object> = {
  idle: {
    y: [0, -5, 0],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
  },
  thinking: {
    y: [0, -8, 0],
    rotate: [0, -2, 2, 0],
    transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
  },
  speaking: {
    y: [0, -3, 0],
    scale: [1, 1.01, 1],
    transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
  },
  happy: {
    y: [0, -15, 0],
    scale: [1, 1.05, 1],
    rotate: [0, -3, 3, 0],
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

const CharacterDisplay = ({ level, state }: CharacterDisplayProps) => {
  return (
    <div className="relative flex items-center justify-center">
      {/* Aura glow behind character */}
      <motion.div
        className="absolute w-[280px] h-[280px] md:w-[360px] md:h-[360px] rounded-full"
        style={{
          background: `radial-gradient(circle, hsl(var(--primary) / 0.15), transparent 70%)`,
        }}
        animate={{
          scale: state === 'speaking' ? [1, 1.1, 1] : state === 'happy' ? [1, 1.2, 1] : [1, 1.05, 1],
          opacity: state === 'thinking' ? [0.3, 0.6, 0.3] : [0.4, 0.7, 0.4],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* State indicator ring */}
      {state === 'thinking' && (
        <motion.div
          className="absolute w-[300px] h-[300px] md:w-[380px] md:h-[380px] rounded-full border-2 border-dashed border-primary/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
      )}

      {/* Character image */}
      <AnimatePresence mode="wait">
        <motion.img
          key={level}
          src={characterImages[level]}
          alt={`AI Agent Level ${level}`}
          className="relative z-10 w-[240px] md:w-[320px] lg:w-[380px] object-contain drop-shadow-2xl select-none"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: 1,
            scale: 1,
            ...stateAnimations[state],
          }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.5 }}
          draggable={false}
        />
      </AnimatePresence>

      {/* Expression overlays */}
      {state === 'happy' && (
        <motion.div
          className="absolute top-[15%] left-1/2 -translate-x-1/2 z-20 pointer-events-none"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: [0, 1, 0], y: -20 }}
          transition={{ duration: 1.5 }}
        >
          <span className="text-3xl">✨</span>
        </motion.div>
      )}

      {state === 'thinking' && (
        <motion.div
          className="absolute top-[5%] right-[15%] z-20 pointer-events-none"
          animate={{ opacity: [0.4, 1, 0.4], y: [0, -5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <span className="text-2xl">💭</span>
        </motion.div>
      )}
    </div>
  );
};

export default CharacterDisplay;
