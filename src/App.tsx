import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import MemoryGame from './games/MemoryGame';
import SlidePuzzle from './games/SlidePuzzle';
import ColorMatch from './games/ColorMatch';
import MathQuiz from './games/MathQuiz';
import './App.css';

export default function App() {
  return (
    <div className="app-layout">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/memory" element={<MemoryGame />} />
          <Route path="/slide" element={<SlidePuzzle />} />
          <Route path="/color" element={<ColorMatch />} />
          <Route path="/math" element={<MathQuiz />} />
        </Routes>
      </main>
    </div>
  );
}
