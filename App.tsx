import React, { useState } from 'react';
import { Experience } from './components/Experience';
import { UI } from './components/UI';

const App: React.FC = () => {
  // TRUE = Tree Shape (Ordered), FALSE = Scattered (Chaos)
  // Starts as FALSE (Scattered) as per "Ignite" concept
  const [isTreeForm, setIsTreeForm] = useState(false);

  return (
    <main className="relative w-full h-screen bg-black overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Experience isTreeForm={isTreeForm} />
      </div>
      <UI isTreeForm={isTreeForm} toggleTree={() => setIsTreeForm(prev => !prev)} />
    </main>
  );
};

export default App;