import React from 'react';

const Gauge = ({ score }) => {
  // Score 0.0 to 1.0
  const rotation = score * 180;
  
  const color = score > 0.75 ? '#ef4444' : score > 0.4 ? '#f59e0b' : '#10b981';
  
  return (
    <div className="relative w-64 h-32 overflow-hidden mx-auto mt-4">
      <div className="w-full h-full bg-gray-700 rounded-t-full relative">
        <div 
          className="absolute bottom-0 left-1/2 w-1 h-full origin-bottom transition-transform duration-700 ease-out"
          style={{
            backgroundColor: 'white',
            transform: `translateX(-50%) rotate(${rotation - 90}deg)`
          }}
        >
          <div className={`w-4 h-4 rounded-full absolute top-0 -left-1.5`} style={{backgroundColor: color}} />
        </div>
      </div>
      <div className="absolute bottom-0 w-full text-center text-2xl font-bold">
        {(score * 100).toFixed(0)}%
      </div>
      <div className="absolute bottom-[-20px] w-full text-center text-xs text-gray-400">RISK SCORE</div>
    </div>
  );
};

export default Gauge;
