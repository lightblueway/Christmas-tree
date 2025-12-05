import React from 'react';

interface UIProps {
  isTreeForm: boolean;
  toggleTree: () => void;
}

export const UI: React.FC<UIProps> = ({ isTreeForm, toggleTree }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
      
      {/* Header */}
      <header className="flex flex-col items-center md:items-start animate-fade-in-down transition-opacity duration-1000">
        <h2 className="text-amber-500 font-serif text-sm tracking-[0.3em] uppercase mb-2 drop-shadow-md">
          The 2024 Collection
        </h2>
        <h1 className="text-4xl md:text-6xl font-serif text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-700 drop-shadow-lg" style={{ fontFamily: '"Cinzel", serif' }}>
          ARIX SIGNATURE
        </h1>
      </header>

      {/* Center Interactive Trigger */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg text-center pointer-events-auto">
         <button 
           onClick={toggleTree}
           className={`
             group relative px-12 py-4 bg-black/40 backdrop-blur-md border border-amber-500/30 
             hover:border-amber-400 hover:bg-black/60 transition-all duration-700 rounded-sm
             overflow-hidden
           `}
         >
           <span className="relative z-10 text-amber-100 font-serif tracking-widest text-xl group-hover:text-white transition-colors duration-500">
             {isTreeForm ? "RELEASE THE SPIRIT" : "IGNITE THE SPIRIT"}
           </span>
           <div className={`
             absolute inset-0 bg-amber-600/20 transform transition-transform duration-700 origin-left
             ${isTreeForm ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}
           `} />
           
           {/* Decorative corner lines */}
           <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-amber-500 opacity-50 group-hover:opacity-100 transition-opacity" />
           <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-amber-500 opacity-50 group-hover:opacity-100 transition-opacity" />
         </button>
      </div>

      {/* Footer / Controls */}
      <footer className="flex justify-between items-end">
        <div className="hidden md:block">
          <p className="text-emerald-800/80 text-xs font-mono">
            MODE: {isTreeForm ? 'AGGREGATED' : 'SCATTERED'}<br/>
            PARTICLES: 15,000+<br/>
            PHYSICS: SIMULATED
          </p>
        </div>

        <div className="text-right pointer-events-auto">
          <div className="flex flex-col items-end gap-2">
            <h3 className={`text-amber-100/80 font-serif italic text-2xl transition-all duration-1000 ${isTreeForm ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-2'}`} style={{ fontFamily: '"Playfair Display", serif' }}>
              Merry Christmas
            </h3>
            <div className={`w-16 h-[1px] bg-amber-500/50 transition-all duration-1000 ${isTreeForm ? 'w-16' : 'w-4'}`} />
            <p className="text-emerald-600 uppercase text-[10px] tracking-widest">
              Interactive 3D Experience
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};