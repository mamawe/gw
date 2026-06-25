import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import MemoryGame from './games/MemoryGame';
import SlidePuzzle from './games/SlidePuzzle';
import ColorMatch from './games/ColorMatch';
import MathQuiz from './games/MathQuiz';
import WordleGame from './games/WordleGame';
import Game2048 from './games/2048Game';
import GulfQuiz from './games/GulfQuiz';
import SnakeGame from './games/SnakeGame';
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
          <Route path="/wordle" element={<WordleGame />} />
          <Route path="/2048" element={<Game2048 />} />
          <Route path="/gulf-quiz" element={<GulfQuiz />} />
          <Route path="/snake" element={<SnakeGame />} />
        </Routes>
      </main>
    </div>
  );
}
