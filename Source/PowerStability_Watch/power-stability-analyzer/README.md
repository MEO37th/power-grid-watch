# Interactive Power Stability Data Analyzer

A fully functional interactive web application for analyzing power system stability using real research data from a 24-bus, 28-transmission line Nigerian power grid.

## 🚀 Features

### **Dynamic Parameter Controls**
- **Auto-calibrated sliders** based on actual research data ranges
- **Real-time responsiveness** with instant visual feedback
- **Parameter sensitivity highlighting** showing system response

### **Comprehensive Visualizations**
- **Bus Analysis**: Voltage vs Angle scatter plots with interactive tooltips
- **Line Analysis**: R-X characteristic bubble charts
- **Network Topology**: D3.js-powered interactive network visualization
- **Statistics Dashboard**: Live calculations of system metrics

### **Stability Prediction**
- **Advanced Algorithm**: Analyzes power balance, voltage stability, and connectivity
- **Real-time Assessment**: Adapts to current parameter settings
- **Actionable Recommendations**: Specific suggestions for system improvement

## 📊 Data Parameters

### **Bus Data (24 buses)**
- **Voltage Magnitude**: 1.000 - 1.050 pu
- **Voltage Angle**: -13.2° to 0°
- **Active Power Demand**: 0 - 515 MW
- **Reactive Power Demand**: 0 - 384 MVar
- **Active Power Generation**: 0 - 531 MW
- **Reactive Power Generation**: 0 - 210 MVar

### **Line Data (28 transmission lines)**
- **Resistance**: 0.0002 - 0.0111 pu
- **Reactance**: 0.0015 - 0.0942 pu
- **Susceptance**: 0.0052 - 0.3245 pu

## 🎯 How to Use

1. **Open the Application**
   ```bash
   # Open in browser
   power-stability-analyzer/index.html
   ```

2. **Interact with Parameters**
   - Adjust sliders for voltage, angle, and power parameters
   - Watch real-time updates across all visualizations
   - Notice sensitivity-based highlighting of affected buses/lines

3. **Analyze Stability**
   - Click "🔮 Predict System Stability" button
   - Review detailed stability assessment and recommendations
   - Explore different visualization tabs

## 🛠️ Technical Implementation

### **Frontend Technologies**
- **HTML5**: Semantic structure and accessibility
- **CSS3**: Responsive design with smooth animations
- **JavaScript (ES6+)**: Modular class-based architecture
- **Chart.js**: Professional charting library
- **D3.js**: Advanced network visualization

### **Key Features**
- **Embedded Data**: Research data included to avoid CORS issues
- **Parameter Sensitivity**: Real-time calculation of system response
- **Responsive Design**: Works on all screen sizes
- **Error Handling**: Robust validation and user feedback

## 📈 System Analysis Capabilities

### **Stability Assessment**
- **Power Balance Analysis**: Generation vs demand ratios
- **Voltage Stability**: Deviation from nominal values
- **Network Connectivity**: Line-to-bus ratio analysis
- **Generation Diversity**: Distribution of generation sources

### **Visual Feedback**
- **Color-coded Status**: Green (stable), Yellow (warning), Red (unstable)
- **Dynamic Highlighting**: Opacity and size changes based on sensitivity
- **Interactive Tooltips**: Detailed information on hover
- **Smooth Transitions**: Professional animations for all updates

## 🔧 Development

### **File Structure**
```
power-stability-analyzer/
├── index.html          # Main application interface
├── styles.css          # Responsive styling and animations
├── script.js           # Core application logic
└── README.md           # This documentation
```

### **Browser Compatibility**
- Modern browsers with ES6+ support
- Chart.js and D3.js libraries included via CDN
- No server-side dependencies required

## 📊 Research Data Integration

The application uses authentic research data from:
- **24-bus Nigerian power system**
- **28 transmission lines**
- **Real voltage and power measurements**
- **Complete parameter ranges for analysis**

## 🎨 User Interface

### **Responsive Layout**
- **Desktop**: Full multi-column layout
- **Tablet**: Adapted grid system
- **Mobile**: Stacked single-column design

### **Interactive Elements**
- **Tabbed Navigation**: Easy switching between analysis modes
- **Dynamic Controls**: Auto-calibrated parameter sliders
- **Visual Feedback**: Real-time highlighting and animations
- **Professional Styling**: Modern gradient backgrounds and shadows

## 🚀 Future Enhancements

- **Additional Chart Types**: Time-series analysis, contour plots
- **Export Functionality**: PDF reports, CSV data export
- **Advanced Algorithms**: Machine learning-based predictions
- **Multi-system Support**: Comparison between different grid configurations

---

**Developed with surgical precision for power system analysis and research.**