import React, { useState } from 'react';
import { Board } from './components/Board';
import { HomeScreen } from './components/HomeScreen';

export default function App() {
  const [started, setStarted] = useState(false);
  return started ? <Board /> : <HomeScreen onPlay={() => setStarted(true)} />;
}
