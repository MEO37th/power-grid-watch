import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Activity, Upload, Play, Pause, SkipForward, Volume2, VolumeX, AlertTriangle, CheckCircle, Zap } from 'lucide-react';

// API service (connects to real backend)
const api = {
  predict: async (mode, features) => {
    try {
      const res = await axios.post('http://localhost:8000/predict', {
        mode: mode,
        features: features
      });
      return res.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
  
  batchPredict: async (mode, dataset) => {
    // Simulate batch predictions for demo mode
    return dataset.map((features, i) => ({
      t: i,
      stability: features[0] > 60 ? 'unstable' : 'stable',
      risk_score: features[0] / 100,
      collapse_risk: features[0] > 75 ? 'high' : features[0] > 40 ? 'medium' : 'low'
    }));
  }
};

// Voice alarm with urgency levels
const speak = (text, muted, isUrgent = false) => {
  if (!('speechSynthesis' in window) || muted) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  
  if (isUrgent) {
    utterance.rate = 1.2;
    utterance.pitch = 1.1;
    utterance.volume = 1.0;
  } else {
    utterance.rate = 1.1;
    utterance.pitch = 1.0;
    utterance.volume = 0.9;
  }
  
  window.speechSynthesis.speak(utterance);
};

// Enhanced Gauge Component with SVG
const Gauge = ({ value, label }) => {
  const angle = (value * 180) - 90;
  const color = value < 0.4 ? '#10b981' : value < 0.75 ? '#f59e0b' : '#ef4444';
  
  return (
    <div className="relative w-64 h-64 mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <path
          d="M 30 150 A 70 70 0 0 1 170 150"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M 30 150 A 70 70 0 0 1 170 150"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={`${value * 220} 220`}
          className="transition-all duration-1000 ease-out"
        />
        <g transform={`rotate(${angle} 100 100)`} className="transition-transform duration-700 ease-out">
          <line x1="100" y1="100" x2="100" y2="40" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="100" cy="100" r="6" fill={color} />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
        <div className="text-5xl font-bold" style={{ color }}>
          {(value * 100).toFixed(1)}%
        </div>
        <div className="text-sm text-gray-400 mt-1">{label}</div>
      </div>
    </div>
  );
};

// Risk Badge Component
const RiskBadge = ({ stability, collapseRisk }) => {
  const isUnstable = stability === 'unstable';
  const bgColor = isUnstable ? 'bg-red-500' : 'bg-green-500';
  const collapseBg = collapseRisk === 'high' ? 'bg-red-600' : collapseRisk === 'medium' ? 'bg-yellow-600' : 'bg-green-600';
  
  return (
    <div className="flex flex-col gap-3">
      <div className={`${bgColor} ${isUnstable ? 'animate-pulse' : ''} rounded-2xl p-6 text-center transition-all duration-500`}>
        <div className="flex items-center justify-center gap-2 text-white">
          {isUnstable ? <AlertTriangle size={32} /> : <CheckCircle size={32} />}
          <span className="text-3xl font-bold uppercase">{stability}</span>
        </div>
      </div>
      <div className={`${collapseBg} rounded-xl p-3 text-center text-white`}>
        <div className="text-xs uppercase tracking-wide opacity-80">Voltage Collapse Risk</div>
        <div className="text-xl font-bold uppercase mt-1">{collapseRisk}</div>
      </div>
    </div>
  );
};

// Time Series Chart
const TimeSeriesChart = ({ data }) => {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.risk_score));
  const height = 100;
  
  return (
    <div className="bg-white/5 rounded-xl p-4 backdrop-blur-sm">
      <div className="text-sm text-gray-400 mb-2">Risk Score Timeline</div>
      <svg viewBox={`0 0 ${data.length * 4} ${height}`} className="w-full" style={{ height: '120px' }}>
        <polyline
          points={data.map((d, i) => `${i * 4},${height - (d.risk_score / max * height)}`).join(' ')}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
        />
        {data.map((d, i) => (
          <circle
            key={i}
            cx={i * 4}
            cy={height - (d.risk_score / max * height)}
            r="2"
            fill={d.collapse_risk === 'high' ? '#ef4444' : d.collapse_risk === 'medium' ? '#f59e0b' : '#10b981'}
          />
        ))}
      </svg>
    </div>
  );
};

// Main App
export default function GridWatch() {
  const [mode, setMode] = useState('24');
  const [features, setFeatures] = useState([1.0, 0.0, 0.2, 0.1, 0.1]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playbackData, setPlaybackData] = useState([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const prevStability = useRef('stable');
  
  const featureLabels = ['Voltage (V)', 'Load (%)', 'Angle (°)', 'Line Flow (%)'];
  
  // --- AUTO-PREDICT ON SLIDER CHANGE ---
  useEffect(() => {
    // Don't predict automatically if we are in Replay mode (it handles itself)
    if (playing) return;
    
    // Set a timer to call the API 400ms after the last slider movement
    const timeoutId = setTimeout(() => {
      fetchPrediction(features);
    }, 400);
    
    return () => clearTimeout(timeoutId);
  }, [features]); // <--- This dependency array makes it run whenever 'features' changes
  
  const fetchPrediction = async (currentFeatures) => {
    setLoading(true);
    try {
      const res = await api.predict(mode, currentFeatures);
      
      // Check for alarm conditions
      if ((prevStability.current === 'stable' && res.stability === 'unstable') ||
          res.risk_score >= 0.75 || res.collapse_risk === 'high') {
        const message = res.collapse_risk === 'high' 
          ? 'Danger! Warning! Grid Collapse Imminent!' 
          : 'Warning! Grid Collapse Imminent!';
        speak(message, muted, true);  // Urgent voice
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 5000);
      }
      
      prevStability.current = res.stability;
      setResult(res);
    } catch (err) {
      console.error('Prediction error:', err);
    }
    setLoading(false);
  };
  
  const handlePredict = async () => {
    await fetchPrediction(features);
  };
  
  const startDemo = async () => {
    speak('Starting replay simulation', muted, false);
    const demoDataset = [
      [50, 40, 25, 45], [55, 42, 28, 48], [58, 45, 30, 50],
      [62, 48, 33, 55], [68, 52, 38, 62], [72, 58, 42, 68],
      [78, 65, 48, 75], [85, 72, 55, 82], [70, 50, 35, 60]
    ];
    const batchResults = await api.batchPredict(mode, demoDataset);
    setPlaybackData(batchResults);
    setCurrentFrame(0);
    setDemoMode(true);
    setPlaying(true);
  };
  
  useEffect(() => {
    if (playing && demoMode && currentFrame < playbackData.length) {
      const timer = setTimeout(() => {
        const frame = playbackData[currentFrame];
        const res = {
          stability: frame.stability,
          risk_score: frame.risk_score,
          collapse_risk: frame.collapse_risk,
          recommended_action: frame.collapse_risk === 'high' 
            ? 'URGENT: Isolate line 3-4, reduce load by 20%' 
            : 'Monitor closely'
        };
        
        if ((prevStability.current === 'stable' && res.stability === 'unstable') ||
            res.risk_score >= 0.75 || res.collapse_risk === 'high') {
          speak('Danger! Warning! Grid Collapse Imminent!', muted, true);
          setShowAlert(true);
          setTimeout(() => setShowAlert(false), 5000);
        }
        
        prevStability.current = res.stability;
        setResult(res);
        setCurrentFrame(c => c + 1);
      }, 1500);
      return () => clearTimeout(timer);
    } else if (currentFrame >= playbackData.length) {
      setPlaying(false);
    }
  }, [playing, currentFrame, playbackData, demoMode, muted]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Zap className="text-green-400" size={32} />
            <div>
              <h1 className="text-2xl font-bold">GridWatch</h1>
              <p className="text-sm text-gray-400">Real-time Grid Stability Monitor</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-sm"
            >
              <option value="24">24-Bus System</option>
              <option value="50">50-Bus System</option>
            </select>
            <button
              onClick={() => setMuted(!muted)}
              className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition"
            >
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        </div>
      </header>
      
      {/* Alert Banner */}
      {showAlert && (
        <div className="bg-red-500 border-2 border-red-400 rounded-xl p-4 mb-6 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} />
            <div>
              <div className="font-bold">CRITICAL ALERT</div>
              <div className="text-sm">{result?.recommended_action}</div>
            </div>
          </div>
        </div>
      )}
      
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Panel - Controls */}
        <div className="space-y-6">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Activity size={20} />
              Control Panel
            </h2>
            <div className="space-y-4">
              {/* Define specific ranges for each input to make it feel realistic */}
              {[
                { label: 'Voltage Mag (p.u.)', min: 0.8, max: 1.2, step: 0.01 }, // Critical around 0.9
                { label: 'Voltage Angle', min: -0.5, max: 0.5, step: 0.01 },
                { label: 'Active Load (P)', min: 0, max: 2.0, step: 0.1 },
                { label: 'Reactive Load (Q)', min: 0, max: 2.0, step: 0.1 },
                { label: 'Line Flow', min: 0, max: 1.5, step: 0.05 }
              ].map((field, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1 text-gray-400">
                    <span>{field.label}</span>
                    <span>{features[i].toFixed(2)}</span>
                  </div>
                  <input 
                    type="range"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={features[i]}
                    onChange={(e) => {
                      const newFeatures = [...features];
                      newFeatures[i] = parseFloat(e.target.value);
                      setFeatures(newFeatures);
                    }}
                    className={`w-full h-1 rounded-lg appearance-none cursor-pointer
                      ${features[i] > field.max * 0.8 ? 'bg-red-500' : 'bg-gray-700 accent-accent'}
                    `}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handlePredict}
                disabled={loading || demoMode}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                {loading ? 'Analyzing...' : 'Predict Status'}
              </button>
            </div>
          </div>
          
          {/* Demo Controls */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold mb-4">Demo Mode</h2>
            <div className="flex gap-3">
              <button
                onClick={startDemo}
                disabled={demoMode && playing}
                className="flex-1 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-600 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                <Play size={20} />
                Start Demo
              </button>
              {demoMode && (
                <>
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-xl transition"
                  >
                    {playing ? <Pause size={20} /> : <Play size={20} />}
                  </button>
                  <button
                    onClick={() => setCurrentFrame(c => Math.min(c + 1, playbackData.length - 1))}
                    disabled={playing}
                    className="bg-white/10 hover:bg-white/20 disabled:bg-gray-600 text-white p-3 rounded-xl transition"
                  >
                    <SkipForward size={20} />
                  </button>
                </>
              )}
            </div>
            {demoMode && (
              <div className="mt-4 text-sm text-gray-400">
                Frame {currentFrame} / {playbackData.length}
              </div>
            )}
          </div>
          
          {demoMode && playbackData.length > 0 && (
            <TimeSeriesChart data={playbackData.slice(0, currentFrame)} />
          )}
        </div>
        
        {/* Right Panel - Results */}
        <div className="space-y-6">
          {result && (
            <>
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <Gauge value={result.risk_score} label="Risk Score" />
              </div>
              <RiskBadge stability={result.stability} collapseRisk={result.collapse_risk} />
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-bold mb-3">Recommended Action</h3>
                <p className="text-gray-300">{result.recommended_action}</p>
              </div>
            </>
          )}
          {!result && (
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-12 border border-white/10 text-center">
              <Activity className="mx-auto mb-4 text-gray-500" size={48} />
              <p className="text-gray-400">Adjust parameters and click Predict to analyze grid stability</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
