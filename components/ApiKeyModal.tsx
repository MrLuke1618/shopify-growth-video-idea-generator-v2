import React, { useState, useEffect } from 'react';
import { XIcon } from './icons/XIcon';
import {
  clearStoredGeminiKey,
  getStoredGeminiKey,
  maskGeminiKey,
  setStoredGeminiKey,
} from '../bridge/byok';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setApiKey('');
      setStatusMsg(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentStored = getStoredGeminiKey();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      clearStoredGeminiKey();
      setErrorMsg(null);
      setStatusMsg('Switched to Zero-Key Demo Sandbox mode.');
      setTimeout(() => onClose(), 800);
      return;
    }

    const res = setStoredGeminiKey(apiKey);
    if (!res.ok) {
      setErrorMsg(res.reason || 'Invalid API key format.');
      return;
    }
    setErrorMsg(null);
    setStatusMsg('Gemini Live BYOK key saved.');
    setTimeout(() => onClose(), 900);
  };

  const handleDisconnect = () => {
    clearStoredGeminiKey();
    setStatusMsg('Disconnected key. Using Zero-Key Demo Sandbox.');
    setTimeout(() => onClose(), 800);
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex justify-center items-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div
        className="bg-panel rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-panel-border"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-5 sticky top-0 bg-panel border-b border-panel-border z-10 flex justify-between items-center">
          <h2 id="api-key-modal-title" className="text-lg font-extrabold text-amber-signal">
            Dual AI Settings · Gemini BYOK
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Close settings modal"
          >
            <XIcon />
          </button>
        </header>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            This app runs immediately in <strong className="text-cyan-signal">Zero-Key Demo Sandbox</strong> mode.
            Optionally connect your own Gemini API key below (stored only in browser{' '}
            <code className="text-xs bg-obsidian px-1.5 py-0.5 rounded">localStorage</code>).
          </p>

          {currentStored && (
            <div className="p-3 rounded-lg bg-amber-signal/10 border border-amber-signal/40 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-100 font-semibold">
                Connected: {maskGeminiKey(currentStored)}
              </span>
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-2.5 py-1 rounded bg-obsidian border border-panel-border text-slate-200 hover:text-white"
              >
                Use Demo Mode
              </button>
            </div>
          )}

          <div>
            <label htmlFor="api-key-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Gemini API Key (AIza...)
            </label>
            <input
              id="api-key-input"
              type="password"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="AIzaSy..."
              className="w-full p-3 bg-obsidian border border-panel-border rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-amber-signal focus:border-amber-signal"
            />
            {errorMsg && <p className="text-xs text-red-400 mt-1.5">{errorMsg}</p>}
            {statusMsg && <p className="text-xs text-emerald-400 mt-1.5">{statusMsg}</p>}
          </div>

          <div className="p-3.5 bg-obsidian rounded-lg border border-panel-border text-xs text-slate-300 space-y-1.5">
            <h3 className="font-bold text-slate-100">Get a Gemini Key</h3>
            <p>
              Visit{' '}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-signal hover:underline font-semibold"
              >
                Google AI Studio API Keys
              </a>{' '}
              and paste your key above, or continue in Demo Mode with zero setup.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-panel-elevated border border-panel-border text-slate-200 hover:text-white"
            >
              Continue in Demo
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-extrabold bg-amber-signal text-obsidian hover:brightness-110"
            >
              Save Gemini Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;
