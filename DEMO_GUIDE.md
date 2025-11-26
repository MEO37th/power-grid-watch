# 🎬 GridWatch - Demo Recording & Testing Guide

## 60-90 Second Demo Script

### Recording Setup
- **Screen Resolution:** 1920x1080 (or 1280x720 minimum)
- **Recording Software:** OBS Studio, Loom, or QuickTime
- **Audio:** Clear microphone (test beforehand)
- **Browser:** Chrome (best Web Speech API support)
- **Preparation:** Run through script 2-3 times before recording

---

## 🎯 Timing Breakdown

### 00:00 - 00:06 | Title & Hook (6 seconds)
**Visual:** Title slide or landing page

**Script:**
> "GridWatch provides real-time early warning for power grid instabilities and voltage collapse events. Let me show you how it prevents blackouts."

**Actions:**
- Show title clearly
- Quick transition to live interface

---

### 00:06 - 00:18 | Interface Tour (12 seconds)
**Visual:** Control panel and UI overview

**Script:**
> "We're monitoring a 24-bus power system. Operators can adjust voltage, load, phase angle, and line flow using these controls—or upload real-time data from SCADA systems via CSV."

**Actions:**
- Hover over bus selector (24/50)
- Show sliders briefly
- Point to CSV upload button (if implemented)
- Keep everything in frame

---

### 00:18 - 00:40 | Normal Operation → Crisis (22 seconds)
**Visual:** Demo mode replay sequence

**Script:**
> "Starting demo replay. Initially at 10% risk—everything's stable, gauge is green. The system is operating normally. Now watch as conditions deteriorate... Load increasing... voltage dropping..."

**Actions:**
- Click "Replay Demo"
- Let replay run naturally
- Show gauge starting low (green)
- Show timeline advancing
- Risk score climbing slowly

**Key Moment at ~35s:**
- Gauge turns yellow, approaching red zone

---

### 00:40 - 00:55 | Alert Triggered (15 seconds)
**Visual:** Critical alert state

**Script:**
> "There! System unstable detected. Voltage collapse risk jumps to HIGH. Listen—[VOICE ALARM PLAYS: **'Danger! Warning! Grid Collapse Imminent!'**] The system immediately recommends: Isolate line 3-4, reduce load by 20%."

**Actions:**
- Show badge flip RED (capture animation)
- Gauge at 80-85% (red zone)
- Alert banner appears (pulsing border)
- **Ensure voice alarm is audible**
- Show recommended action text clearly
- Pause slightly to let alarm finish

---

### 00:55 - 01:10 | Intervention & Resolution (15 seconds)
**Visual:** Manual control adjustment

**Script:**
> "An operator takes immediate action—reducing the load. Watch the risk drop: 85%... 60%... 35%. Alarm stops. Badge returns to green. Crisis averted through early detection."

**Actions:**
- Exit demo mode OR adjust load slider manually
- Show gauge needle dropping in real-time
- Risk badge changes from RED → GREEN
- Show "System operating normally" message

---

### 01:10 - 01:30 | Impact & Next Steps (20 seconds)
**Visual:** Architecture slide or key features

**Script:**
> "GridWatch's modular architecture makes it easy to integrate advanced models—like UPFC optimization and edge inference from my thesis research. We're ready for pilot deployment with distribution utilities. This technology can prevent the next major blackout."

**Actions:**
- Show architecture diagram briefly
- Display roadmap or next steps
- End with contact info/call to action

---

### 01:30 | Closing (2-3 seconds)
**Visual:** Logo or demo URL

**Script:**
> "Thank you. Try it yourself at [URL]."

**Actions:**
- Show demo link clearly
- Fade to black or end card

---

## 🎯 Recording Checklist

### Pre-Recording
- [ ] Backend running on localhost:8000 (or deployed URL)
- [ ] Frontend running smoothly
- [ ] Demo mode tested and working
- [ ] Voice alarm tested (unmuted, working in browser)
- [ ] Screen resolution set correctly
- [ ] Close unnecessary tabs/notifications
- [ ] Full screen the browser (F11)
- [ ] Practice script 2-3 times

### During Recording
- [ ] Speak clearly and at moderate pace
- [ ] Pause briefly after voice alarm plays
- [ ] Keep mouse movements smooth
- [ ] Don't cover important UI elements
- [ ] Show transitions completely (don't cut mid-animation)
- [ ] Check audio levels

### Post-Recording
- [ ] Trim any dead air at start/end
- [ ] Add captions if needed
- [ ] Export at 1080p (or 720p minimum)
- [ ] File size < 50MB (compress if needed)
- [ ] Test playback before submission

---

## 🧪 Testing Checklist

### Backend Tests

#### Manual API Testing
```bash
# Test health endpoint
curl http://localhost:8000/health
# Expected: {"status":"healthy","models_loaded":false,"available_models":["24","50"]}

# Test predict endpoint
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[0.65,0.45,0.30,0.55,0.50]}'
# Expected: {"stability":"stable","risk_score":0.3,"collapse_risk":"low",...}

# Test with high risk values
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[1.2,1.0,0.9,0.95,1.1]}'
# Expected: Higher risk_score, "unstable", "high" collapse_risk
```

#### Model Loader Tests
```bash
cd backend
python -c "
from model_loader import ModelManager
mm = ModelManager()
print('Models loaded:', mm.is_loaded())
print('24-bus info:', mm.get_model_info('24'))
"
```

#### Adapter Tests
```bash
python -c "
from adapter import Adapter
adapter = Adapter()
features = [0.65, 0.45, 0.30, 0.55, 0.50]
x = adapter.map_input(features)
print('Mapped features:', x)
print('Expected columns:', adapter.get_expected_columns('24'))
"
```

---

### Frontend Tests

#### Component Tests
- [ ] Gauge renders correctly
- [ ] Needle animates smoothly (0 → 100%)
- [ ] Color transitions (green → yellow → red)
- [ ] Risk badge updates correctly
- [ ] Alert banner shows/hides appropriately

#### Interaction Tests
- [ ] All sliders adjust values
- [ ] Predict button triggers API call
- [ ] Loading state shows during prediction
- [ ] Results update UI correctly
- [ ] Replay Demo button works

#### Demo Mode Tests
- [ ] Start Demo button initiates sequence
- [ ] Play/Pause controls work
- [ ] Timeline progresses smoothly
- [ ] Chart updates with new data points
- [ ] Gauge animates during replay

#### Voice Alarm Tests
- [ ] Alarm triggers at risk_score >= 0.75
- [ ] Alarm triggers on stable → unstable transition
- [ ] Alarm triggers when collapse_risk = "high"
- [ ] Mute toggle silences alarm
- [ ] Volume icon shows current state (🔊/🔇)
- [ ] Alarm stops after completion
- [ ] Message: "Danger! Warning! Grid Collapse Imminent!"

#### Browser Compatibility
- [ ] Chrome ✅ (best support)
- [ ] Edge ✅ (good support)
- [ ] Firefox ⚠️ (may require user gesture)
- [ ] Safari ⚠️ (limited support)
- [ ] Mobile 🚫 (limited/no support)

#### Responsive Design Tests
- [ ] Desktop (1920x1080): Full layout
- [ ] Laptop (1366x768): Adjusted layout
- [ ] Tablet (768px): Stacked layout
- [ ] Mobile (375px): Single column

---

### Integration Tests

#### Full Workflow

**Scenario 1: Normal operation**
1. Set sliders to: [0.5, 0.4, 0.3, 0.45, 0.5]
2. Click Predict
3. Expect: Stable, Low risk, Green badge
4. No voice alarm

**Scenario 2: Warning level**
1. Set sliders to: [0.7, 0.6, 0.5, 0.65, 0.7]
2. Click Predict
3. Expect: Possible unstable, Medium risk, Yellow badge
4. No voice alarm yet

**Scenario 3: Critical level**
1. Set sliders to: [1.2, 1.0, 0.9, 0.95, 1.1]
2. Click Predict
3. Expect: Unstable, High risk, Red badge
4. Voice alarm plays: **"Danger! Warning! Grid Collapse Imminent!"**
5. Alert banner shows (pulsing border)
6. Recommended action displayed

**Scenario 4: Demo replay**
1. Click "Replay Demo"
2. Watch full sequence
3. Verify transitions occur
4. Check voice alarm fires at correct moment
5. Verify chart updates

---

### Performance Tests
- [ ] Prediction response < 500ms
- [ ] UI renders in < 2s on initial load
- [ ] Gauge animation smooth (60fps)
- [ ] No memory leaks during demo replay
- [ ] Demo replay completes in ~20 seconds

---

## 🎥 Video Editing Tips

### Software Options
- **Free:** DaVinci Resolve, Shotcut
- **Paid:** Adobe Premiere, Final Cut Pro
- **Simple:** iMovie, Windows Video Editor

### Editing Steps
1. Import recording
2. Trim dead air at start/end (max 2 seconds buffer)
3. Add title card (optional, 2-3 seconds)
4. Ensure voice alarm is clear (boost audio if needed)
5. Add captions for key moments:
   - "Risk: 10% → Normal"
   - "Voice Alarm Activated"
   - "Risk Reduced: 85% → 35%"
6. Add end card with URL (3 seconds)

### Export Settings
- **Format:** MP4 (H.264)
- **Resolution:** 1080p or 720p
- **Frame rate:** 30fps
- **Bitrate:** 5-8 Mbps
- **Audio:** AAC, 192 kbps

---

## 📊 Demo Data Sequences

### Sequence 1: Stable Throughout
```csv
V_mag,Angle,Load_P,Load_Q,Line_Flow
0.50,0.40,0.30,0.35,0.45
0.52,0.42,0.32,0.37,0.47
0.51,0.41,0.31,0.36,0.46
```

### Sequence 2: Gradual Decline
```csv
V_mag,Angle,Load_P,Load_Q,Line_Flow
0.50,0.40,0.30,0.35,0.45
0.55,0.45,0.35,0.40,0.50
0.62,0.52,0.42,0.47,0.57
0.70,0.60,0.50,0.55,0.65
0.75,0.68,0.58,0.63,0.73
```

### Sequence 3: Critical Event (Use for Demo!)
```csv
V_mag,Angle,Load_P,Load_Q,Line_Flow,timestamp
0.50,0.40,0.30,0.35,0.45,2024-01-01 00:00:00
0.55,0.42,0.32,0.37,0.48,2024-01-01 00:01:00
0.58,0.45,0.35,0.40,0.50,2024-01-01 00:02:00
0.62,0.48,0.38,0.43,0.55,2024-01-01 00:03:00
0.68,0.52,0.42,0.47,0.62,2024-01-01 00:04:00
0.72,0.58,0.48,0.53,0.68,2024-01-01 00:05:00
0.78,0.65,0.55,0.60,0.75,2024-01-01 00:06:00
0.85,0.72,0.62,0.67,0.82,2024-01-01 00:07:00
0.90,0.80,0.70,0.75,0.88,2024-01-01 00:08:00
0.70,0.50,0.40,0.45,0.60,2024-01-01 00:09:00
```

---

## ✅ Final Submission Checklist

### Required Files
- [ ] demo_video.mp4 (60-90 seconds, < 50MB)
- [ ] pitch_deck.pdf (8 slides)
- [ ] README.md (setup instructions)
- [ ] Working demo link OR deployed URL
- [ ] GitHub repository (public)

### Optional But Recommended
- [ ] Screenshots folder with key UI states
- [ ] ARCHITECTURE.md with system design details
- [ ] Sample CSV files for testing
- [ ] Installation script (setup.sh or setup.bat)

---

## 🎯 Judging Criteria Focus

1. **Functionality:** Does it work? Does voice alarm fire?
2. **Design:** Is UI polished and professional?
3. **Innovation:** AI-powered early warning system
4. **Impact:** Addresses real problem (blackouts)
5. **Completeness:** Full stack, documented, deployable

---

## 🏆 Winning Tips

1. **Make it visual:** Judges remember what they see
2. **Demo the "wow" moment:** Voice alarm + red alert
3. **Show real impact:** "Prevents $150B in annual losses"
4. **Keep it simple:** Don't overcomplicate the explanation
5. **Nail the demo:** Practice 5+ times before recording
6. **Professional polish:** Smooth animations, no bugs on camera
7. **Clear call to action:** "Ready for pilot deployment"

---

## 🚀 Quick Test Commands

```bash
# Start everything
cd grid-guardian-ai
START_BACKEND.bat
START_FRONTEND.bat

# Test backend
curl http://localhost:8000/health

# Test prediction
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[1.2,1.0,0.9,0.95,1.1]}'

# Open browser
start http://localhost:5173
```

---

## 📝 Demo Day Checklist

### 30 Minutes Before
- [ ] Close all unnecessary applications
- [ ] Disable notifications
- [ ] Test internet connection
- [ ] Start backend and frontend
- [ ] Test voice alarm
- [ ] Practice script one more time

### 5 Minutes Before
- [ ] Full screen browser (F11)
- [ ] Check audio levels
- [ ] Ensure unmuted (🔊)
- [ ] Take a deep breath

### During Demo
- [ ] Speak clearly
- [ ] Show confidence
- [ ] Let voice alarm play fully
- [ ] Smile (if on camera)

---

**Good luck! 🚀**

*Remember: The voice alarm saying "Danger! Warning! Grid Collapse Imminent!" is your wow moment. Make sure it's loud and clear!*
