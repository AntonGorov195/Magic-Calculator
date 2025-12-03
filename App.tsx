import React, { useState, useEffect, useCallback, useRef } from 'react';
import Display from './components/Display';
import Button from './components/Button';
import { ButtonType, Operator } from './types';
import { AudioManager, TrackType } from './utils/audio';

const App: React.FC = () => {
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState<boolean>(false);
  const [expressionPreview, setExpressionPreview] = useState<string>('');
  const [volume, setVolume] = useState<number>(0); // Default 0
  
  // Audio Manager Reference
  const audioManager = useRef<AudioManager | null>(null);

  // Initialize Audio Manager lazily
  useEffect(() => {
    if (!audioManager.current) {
      audioManager.current = new AudioManager();
      audioManager.current.setVolume(0); // Ensure it starts at 0
      // Schedule neutral track to play once user interacts (handled by AudioContext state)
      audioManager.current.playTrack('neutral'); 
    }
  }, []);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    audioManager.current?.setVolume(newVol);
  };

  const MAX_DIGITS = 12;

  // Helper to trigger click sound
  const playClick = () => {
    audioManager.current?.playClick();
  };

  // Helper to change music track
  const setMusicTrack = (track: TrackType) => {
    audioManager.current?.playTrack(track);
  };

  // Formatting utility
  const formatResult = (num: number): string => {
    const numStr = num.toString();
    if (numStr.length > MAX_DIGITS) {
      if (Math.abs(num) > 999999999999 || (Math.abs(num) < 0.00000001 && num !== 0)) {
        return num.toExponential(6).replace('+', ''); 
      }
      return parseFloat(num.toPrecision(10)).toString();
    }
    return numStr;
  };

  const calculate = (first: number, second: number, op: Operator): number | string => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '×': return first * second;
      case '÷': 
        if (second === 0) return "Error";
        return first / second;
      default: return second;
    }
  };

  const inputDigit = useCallback((digit: string) => {
    playClick();
    if (waitingForSecondOperand) {
      setDisplayValue(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplayValue(prev => {
        if (prev === '0' || prev === 'Error') return digit;
        if (prev.replace('.', '').length >= MAX_DIGITS) return prev;
        return prev + digit;
      });
    }
  }, [waitingForSecondOperand]);

  const inputDecimal = useCallback(() => {
    playClick();
    if (waitingForSecondOperand) {
      setDisplayValue('0.');
      setWaitingForSecondOperand(false);
      return;
    }

    if (!displayValue.includes('.')) {
      setDisplayValue(prev => {
        if (prev.length >= MAX_DIGITS) return prev;
        return prev + '.';
      });
    }
  }, [displayValue, waitingForSecondOperand]);

  const handleClear = useCallback(() => {
    playClick();
    setMusicTrack('neutral'); // Reset to neutral music
    setDisplayValue('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
    setExpressionPreview('');
  }, []);

  const handleOperator = useCallback((nextOperator: Operator) => {
    playClick();
    
    // Change music based on elemental operator
    let track: TrackType = 'neutral';
    switch (nextOperator) {
      case '+': track = 'upbeat'; break;    // Earth
      case '-': track = 'pensive'; break;   // Water
      case '×': track = 'energetic'; break; // Fire
      case '÷': track = 'tense'; break;     // Air
    }
    setMusicTrack(track);

    const inputValue = parseFloat(displayValue);

    if (displayValue === "Error") {
      setDisplayValue('0');
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecondOperand(false);
      setExpressionPreview('');
      setMusicTrack('neutral');
      return;
    }

    if (operator && waitingForSecondOperand) {
      setOperator(nextOperator);
      setExpressionPreview(`${firstOperand} ${nextOperator}`);
      return;
    }

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator);
      
      if (result === "Error") {
        setDisplayValue("Error");
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(true);
        setExpressionPreview('');
        return;
      } else {
        const resultNum = result as number;
        const formatted = formatResult(resultNum);
        setDisplayValue(formatted);
        setFirstOperand(resultNum);
      }
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
    
    // Preview Logic
    const currentVal = firstOperand === null ? inputValue : (operator ? calculate(firstOperand, inputValue, operator) : firstOperand);
    if (currentVal !== "Error") {
      setExpressionPreview(`${formatResult(currentVal as number)} ${nextOperator}`);
    }
  }, [displayValue, firstOperand, operator, waitingForSecondOperand]);

  const handleEquals = useCallback(() => {
    playClick();
    
    if (!operator || firstOperand === null) return;

    // Stop music on result
    setMusicTrack('none');

    const inputValue = parseFloat(displayValue);
    const result = calculate(firstOperand, inputValue, operator);

    if (result === "Error") {
      setDisplayValue("Error");
    } else {
      setDisplayValue(formatResult(result as number));
      setFirstOperand(null);
    }
    
    setOperator(null);
    setWaitingForSecondOperand(true);
    setExpressionPreview('');
  }, [displayValue, firstOperand, operator]);

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key } = event;

      if (/\d/.test(key)) {
        event.preventDefault();
        inputDigit(key);
      } else if (key === '+') handleOperator('+');
      else if (key === '-') handleOperator('-');
      else if (key === '*') handleOperator('×');
      else if (key === '/') {
        event.preventDefault();
        handleOperator('÷');
      } else if (key === '.') inputDecimal();
      else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        handleClear();
      } else if (key === 'Backspace') {
        if (!waitingForSecondOperand && displayValue !== 'Error' && displayValue.length > 0) {
            playClick(); 
            setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputDigit, inputDecimal, handleOperator, handleEquals, handleClear, displayValue, waitingForSecondOperand]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 gap-6">
      
      {/* Volume Control */}
      <div className="w-[300px] flex flex-col gap-2">
        <label htmlFor="volume" className="text-stone-400 font-cinzel text-sm tracking-widest text-center">
          Enchanted Resonance (Music)
        </label>
        <input 
          id="volume"
          type="range" 
          min="0" 
          max="0.5" 
          step="0.01" 
          value={volume} 
          onChange={handleVolumeChange}
          className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-stone-500 hover:accent-emerald-500 transition-colors"
        />
      </div>

      {/* Calculator Container: Enchanted Stone Artifact */}
      <div className="w-[300px] bg-stone-900 rounded-lg overflow-hidden shadow-2xl flex flex-col border-4 border-stone-700 relative">
        
        {/* Artifact Decorative Corners (CSS shapes or pseudo-elements not fully viable without SVG, using borders to simulate) */}
        
        {/* Unified Display Area */}
        <Display value={displayValue} expression={expressionPreview} />

        {/* Unified Keypad Area */}
        <div className="bg-stone-900 p-4 border-t-2 border-stone-800">
          <div className="grid grid-cols-4 gap-3">
            
            {/* Row 1 */}
            <Button label="C" onClick={handleClear} type={ButtonType.Function} span={3} />
            <Button label="÷" onClick={() => handleOperator('÷')} type={ButtonType.Operator} />

            {/* Row 2 */}
            <Button label="7" onClick={inputDigit} />
            <Button label="8" onClick={inputDigit} />
            <Button label="9" onClick={inputDigit} />
            <Button label="×" onClick={() => handleOperator('×')} type={ButtonType.Operator} />

            {/* Row 3 */}
            <Button label="4" onClick={inputDigit} />
            <Button label="5" onClick={inputDigit} />
            <Button label="6" onClick={inputDigit} />
            <Button label="-" onClick={() => handleOperator('-')} type={ButtonType.Operator} />

            {/* Row 4 */}
            <Button label="1" onClick={inputDigit} />
            <Button label="2" onClick={inputDigit} />
            <Button label="3" onClick={inputDigit} />
            <Button label="+" onClick={() => handleOperator('+')} type={ButtonType.Operator} />

            {/* Row 5 */}
            <Button label="0" onClick={inputDigit} span={2} />
            <Button label="." onClick={inputDecimal} />
            <Button label="=" onClick={handleEquals} type={ButtonType.Function} />

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;