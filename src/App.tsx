import { useState } from 'react';
import { GlobeView } from './components/GlobeView';
import { SolarSystem } from './components/SolarSystem';

export function App() {
  const [space, setSpace] = useState(false);
  return space ? <SolarSystem onExit={() => setSpace(false)} /> : <GlobeView onSolar={() => setSpace(true)} />;
}

export default App;
