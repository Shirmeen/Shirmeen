import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import SoundDock from '../components/SoundDock';
import { SoundEngine } from '../utils/soundEngine';

function createMockAudioContext() {
  const createAudioParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: jest.fn(),
    linearRampToValueAtTime: jest.fn(),
    exponentialRampToValueAtTime: jest.fn(),
    cancelScheduledValues: jest.fn(),
  });

  const makeNode = () => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
    gain: createAudioParam(1),
    frequency: createAudioParam(440),
    Q: createAudioParam(1),
    threshold: createAudioParam(-16),
    ratio: createAudioParam(4),
    type: 'sine',
    buffer: null,
    start: jest.fn(),
    stop: jest.fn(),
  });

  return {
    state: 'running',
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: jest.fn().mockResolvedValue(undefined),
    createDynamicsCompressor: jest.fn(makeNode),
    createConvolver: jest.fn(makeNode),
    createGain: jest.fn(makeNode),
    createBiquadFilter: jest.fn(makeNode),
    createOscillator: jest.fn(makeNode),
    createBufferSource: jest.fn(makeNode),
    createBuffer: jest.fn((channels, length) => ({
      getChannelData: () => new Float32Array(length),
    })),
  };
}

describe('SoundEngine', () => {
  afterEach(() => {
    delete window.AudioContext;
    jest.clearAllMocks();
  });

  test('degrades gracefully when AudioContext is unavailable', () => {
    delete window.AudioContext;
    const engine = new SoundEngine();
    expect(engine.init()).toBe(false);
    expect(() => engine.playTap()).not.toThrow();
    expect(() => engine.startMusic()).not.toThrow();
    expect(engine.toggleMusic()).toBe(false);
    expect(engine.toggleSfx()).toBe(false);
    engine.destroy();
  });

  test('synthesizes Web Audio nodes for tap SFX and ambient music', () => {
    const mockCtx = createMockAudioContext();
    window.AudioContext = jest.fn(() => mockCtx);

    const engine = new SoundEngine();
    engine.playTap();
    expect(mockCtx.createDynamicsCompressor).toHaveBeenCalledTimes(1);
    expect(mockCtx.createConvolver).toHaveBeenCalledTimes(1);
    expect(mockCtx.createBufferSource).toHaveBeenCalledTimes(1);
    expect(mockCtx.createOscillator).toHaveBeenCalled();

    engine.startMusic();
    expect(engine.started).toBe(true);
    engine.destroy();
  });

  test('tracks clicks and interactive target hits via global pointerdown', () => {
    const mockCtx = createMockAudioContext();
    window.AudioContext = jest.fn(() => mockCtx);

    const engine = new SoundEngine();
    const detach = engine.attachGlobalListeners();

    const btn = document.createElement('button');
    document.body.appendChild(btn);
    btn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));

    expect(engine.getState().clicks).toBe(2);
    expect(engine.getState().targets).toBe(1);

    btn.remove();
    detach();
    engine.destroy();
  });
});

describe('SoundDock component', () => {
  test('renders SFX and Music toggle buttons and toggles states on click', () => {
    render(<SoundDock />);

    const sfxBtn = screen.getByRole('button', { name: /click sound effect/i });
    const musicBtn = screen.getByRole('button', { name: /ambient music/i });

    expect(sfxBtn).toHaveTextContent(/sfx on/i);
    expect(musicBtn).toHaveTextContent(/mute music/i);

    fireEvent.click(sfxBtn);
    expect(sfxBtn).toHaveTextContent(/sfx off/i);

    fireEvent.click(musicBtn);
    expect(musicBtn).toHaveTextContent(/play music/i);

    // Reset singleton state back to defaults
    fireEvent.click(sfxBtn);
    fireEvent.click(musicBtn);
  });
});
