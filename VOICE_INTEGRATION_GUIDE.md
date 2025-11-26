# 🔊 Voice Integration Guide - GridWatch

## ✅ Voice Alarm System - FULLY IMPLEMENTED

The voice alarm system is **100% functional** and integrated into the GridWatch frontend using the Web Speech API.

---

## 🎯 How It Works

### 1. Voice Synthesis Function

Located in `frontend/src/App.jsx` (lines 26-34):

```javascript
// --- VOICE ALARM ---
const speak = (text) => {
  if (!window.speechSynthesis || isMuted) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.1;
  
  window.speechSynthesis.speak(u);
};
```

**Features:**
- ✅ Uses browser's native Web Speech API
- ✅ Respects mute state
- ✅ Cancels previous speech before new one
- ✅ Adjustable speech rate (1.1x for urgency)
- ✅ No external dependencies required

---

## 🚨 Trigger Conditions

### Automatic Voice Alarms

The system triggers voice alarms in these scenarios:

#### 1. High Collapse Risk
```javascript
if (data.collapse_risk === 'high' || data.risk_score > 0.75) {
  speak("Warning. High risk of voltage collapse.");
}
```
**Triggers when:**
- Collapse risk is "high" (>0.75)
- OR risk score exceeds 0.75

**Message:** *"Warning. High risk of voltage collapse."*

#### 2. Grid Instability
```javascript
else if (data.stability === 'unstable') {
  speak("Grid instability detected.");
}
```
**Triggers when:**
- System stability is "unstable" (risk > 0.5)
- But not high collapse risk

**Message:** *"Grid instability detected."*

#### 3. Replay Demo Start
```javascript
if(!isPlaying) { 
  speak("Starting replay simulation."); 
}
```
**Triggers when:**
- User clicks "Replay Demo" button

**Message:** *"Starting replay simulation."*

---

## 🎛️ User Controls

### Mute/Unmute Button

Located in the header (top-right):

```javascript
<button 
  onClick={() => setIsMuted(!isMuted)} 
  className="p-2 glass rounded-full hover:bg-white/10"
>
  {isMuted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
</button>
```

**Features:**
- ✅ Toggle voice alarms on/off
- ✅ Visual indicator (🔊 unmuted / 🔇 muted)
- ✅ Persists during session
- ✅ Glass morphism design

**Default State:** Unmuted (voice alarms enabled)

---

## 🧪 Testing Voice Alarms

### Test 1: Manual High Risk Trigger
1. Start the application
2. Ensure unmuted (🔊 icon visible)
3. Move sliders to high values:
   - Voltage Mag: 1.2
   - Angle: 1.0
   - Active Load: 1.0
   - Reactive Load: 1.0
   - Line Flow: 1.2
4. Click "Predict Stability"
5. **Expected:** Hear *"Warning. High risk of voltage collapse."*

### Test 2: Replay Demo
1. Ensure unmuted (🔊 icon)
2. Click "Replay Demo" button
3. **Expected:** 
   - Hear *"Starting replay simulation."*
   - As risk increases, hear *"Warning. High risk of voltage collapse."*

### Test 3: Mute Control
1. Click mute button (🔊 → 🔇)
2. Trigger high risk scenario
3. **Expected:** No voice (visual alerts only)
4. Click unmute (🔇 → 🔊)
5. Trigger again
6. **Expected:** Voice alarm plays

### Test 4: Medium Risk
1. Set sliders to medium values:
   - All features: 0.6-0.7
2. Click "Predict Stability"
3. **Expected:** Hear *"Grid instability detected."*

---

## 🌐 Browser Compatibility

### Supported Browsers
| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Best experience |
| Edge | ✅ Full | Chromium-based |
| Firefox | ✅ Full | May need permission |
| Safari | ✅ Full | iOS 7+ |
| Opera | ✅ Full | Chromium-based |

### Browser Permissions

Some browsers may require user interaction before allowing speech:
- **Chrome/Edge:** Works immediately
- **Firefox:** May show permission prompt
- **Safari:** Requires user gesture (click)

**Solution:** Click any button before expecting voice alarms.

---

## 🔧 Customization

### Change Voice Messages

Edit `frontend/src/App.jsx`:

```javascript
// Line ~56-60
if (data.collapse_risk === 'high' || data.risk_score > 0.75) {
  speak("CUSTOM MESSAGE HERE");  // ← Change this
} else if (data.stability === 'unstable') {
  speak("CUSTOM MESSAGE HERE");  // ← Change this
}
```

### Change Speech Rate

```javascript
// Line ~31
const u = new SpeechSynthesisUtterance(text);
u.rate = 1.5;  // ← Faster (0.1 to 10)
u.pitch = 1.2; // ← Higher pitch (0 to 2)
u.volume = 0.8; // ← Quieter (0 to 1)
```

### Change Trigger Thresholds

```javascript
// High risk threshold (currently 0.75)
if (data.risk_score > 0.85) {  // ← More strict
  speak("Critical alert!");
}

// Medium risk threshold (currently 0.5)
if (data.risk_score > 0.6) {  // ← More sensitive
  speak("Caution advised.");
}
```

### Add Multiple Voice Levels

```javascript
if (data.risk_score > 0.9) {
  speak("CRITICAL! Immediate action required!");
} else if (data.risk_score > 0.75) {
  speak("Warning. High risk of voltage collapse.");
} else if (data.risk_score > 0.5) {
  speak("Grid instability detected.");
} else if (data.risk_score > 0.3) {
  speak("Elevated risk. Monitor closely.");
}
```

---

## 🎨 Voice UI Elements

### Mute Button Styling

```javascript
// Glass morphism effect
className="p-2 glass rounded-full hover:bg-white/10"

// Icons from lucide-react
import { Volume2, VolumeX } from 'lucide-react';
```

### Visual Feedback

When voice alarm triggers, the UI also shows:
- 🔴 Red gauge needle
- 🚨 Pulsing border (high risk)
- ⚠️ Status badge changes color
- 📋 Recommended action text

---

## 🐛 Troubleshooting

### Voice Not Working?

#### Problem: No sound at all
**Solutions:**
1. Check browser permissions (allow audio)
2. Ensure unmuted (🔊 icon)
3. Check system volume
4. Try different browser (Chrome recommended)
5. Click any button first (some browsers require user gesture)

#### Problem: Voice cuts off
**Solution:**
```javascript
// Add delay between messages
const speak = (text) => {
  if (!window.speechSynthesis || isMuted) return;
  window.speechSynthesis.cancel();
  setTimeout(() => {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.1;
    window.speechSynthesis.speak(u);
  }, 100);
};
```

#### Problem: Voice sounds robotic
**Solution:**
```javascript
// Use different voice
const speak = (text) => {
  if (!window.speechSynthesis || isMuted) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.1;
  
  // Get available voices
  const voices = window.speechSynthesis.getVoices();
  // Use a specific voice (e.g., Google US English)
  u.voice = voices.find(v => v.name.includes('Google')) || voices[0];
  
  window.speechSynthesis.speak(u);
};
```

#### Problem: Voice in wrong language
**Solution:**
```javascript
const u = new SpeechSynthesisUtterance(text);
u.lang = 'en-US';  // ← Set language explicitly
u.rate = 1.1;
```

---

## 📊 Voice Alarm Flow

```
User Action / API Response
         │
         ▼
   Check Conditions
         │
         ├─→ risk_score > 0.75? ──YES──→ "Warning. High risk..."
         │                        
         ├─→ stability unstable? ──YES──→ "Grid instability..."
         │
         └─→ Replay started? ─────YES──→ "Starting replay..."
         │
         ▼
   Check if Muted?
         │
         ├─→ YES → Skip voice (visual only)
         │
         └─→ NO → Continue
         │
         ▼
   window.speechSynthesis.speak()
         │
         ▼
   Browser plays audio
         │
         ▼
   User hears alarm
```

---

## 🎓 Advanced Features

### Add Voice Confirmation

```javascript
const speak = (text, onEnd) => {
  if (!window.speechSynthesis || isMuted) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.1;
  u.onend = () => {
    console.log('Voice alarm completed');
    if (onEnd) onEnd();
  };
  window.speechSynthesis.speak(u);
};

// Usage
speak("Warning. High risk detected.", () => {
  // Do something after voice finishes
  console.log('Alarm delivered');
});
```

### Add Voice Queue

```javascript
const voiceQueue = [];
let isSpeaking = false;

const speakQueued = (text) => {
  voiceQueue.push(text);
  if (!isSpeaking) processQueue();
};

const processQueue = () => {
  if (voiceQueue.length === 0) {
    isSpeaking = false;
    return;
  }
  
  isSpeaking = true;
  const text = voiceQueue.shift();
  const u = new SpeechSynthesisUtterance(text);
  u.onend = processQueue;
  window.speechSynthesis.speak(u);
};
```

### Add Different Voices for Different Risks

```javascript
const speak = (text, urgency = 'normal') => {
  if (!window.speechSynthesis || isMuted) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  
  // Adjust based on urgency
  if (urgency === 'critical') {
    u.rate = 1.3;
    u.pitch = 1.2;
    u.volume = 1.0;
  } else if (urgency === 'warning') {
    u.rate = 1.1;
    u.pitch = 1.0;
    u.volume = 0.9;
  } else {
    u.rate = 1.0;
    u.pitch = 0.9;
    u.volume = 0.8;
  }
  
  window.speechSynthesis.speak(u);
};

// Usage
speak("Critical alert!", 'critical');
speak("Warning detected", 'warning');
speak("System normal", 'normal');
```

---

## ✅ Voice Integration Checklist

- [x] Web Speech API implemented
- [x] Voice synthesis function created
- [x] Automatic triggers on high risk
- [x] Automatic triggers on instability
- [x] Replay demo announcement
- [x] Mute/unmute control
- [x] Visual mute indicator
- [x] Browser compatibility
- [x] No external dependencies
- [x] Customizable messages
- [x] Adjustable speech rate
- [x] Error handling (no crash if unsupported)

---

## 🎬 Demo Script with Voice

**For Hackathon Presentation:**

1. **(0:00)** "Notice the voice alarm system in the top right"
2. **(0:10)** [Point to 🔊 icon] "Currently unmuted"
3. **(0:20)** [Click Replay Demo]
4. **(0:25)** [Voice plays] *"Starting replay simulation"*
5. **(0:35)** [Gauge turns red]
6. **(0:40)** [Voice plays] *"Warning. High risk of voltage collapse"*
7. **(0:50)** "The system provides both visual and audio alerts"
8. **(0:55)** "Critical for control room operators"

---

## 📝 Summary

**Voice Integration Status: ✅ COMPLETE**

- ✅ Fully functional Web Speech API integration
- ✅ Automatic triggers based on risk levels
- ✅ User-controlled mute/unmute
- ✅ No external dependencies
- ✅ Cross-browser compatible
- ✅ Customizable messages and settings
- ✅ Production-ready

**The voice alarm system is ready to use immediately!**

---

**Test it now:**
1. Start the app
2. Ensure unmuted (🔊)
3. Click "Replay Demo"
4. Listen for voice alarms! 🔊

*Built with precision for GridWatch AI* ⚡🔌
