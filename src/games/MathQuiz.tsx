import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface Question {
  a: number;
  b: number;
  op: string;
  opAr: string;
  answer: number;
  options: number[];
}

const OPS = [
  { symbol: '+', ar: '+' },
  { symbol: '-', ar: '−' },
  { symbol: '×', ar: '×' },
];

const ARABIC_NUM = (n: number): string => {
  const map: Record<string, string> = {
    '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
    '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩',
  };
  return String(n).replace(/\d/g, d => map[d] || d);
};

function generateQuestion(): Question {
  const op = OPS[Math.floor(Math.random() * OPS.length)];
  let a, b, answer;
  switch (op.symbol) {
    case '+':
      a = Math.floor(Math.random() * 20) + 1;
      b = Math.floor(Math.random() * 20) + 1;
      answer = a + b;
      break;
    case '-':
      a = Math.floor(Math.random() * 20) + 5;
      b = Math.floor(Math.random() * a) + 1;
      answer = a - b;
      break;
    case '×':
      a = Math.floor(Math.random() * 10) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      answer = a * b;
      break;
    default:
      a = 1; b = 1; answer = 2;
  }
  // Generate 4 options including the correct answer
  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 10) - 5;
    const opt = answer + offset;
    if (opt >= 0) options.add(opt);
  }
  const shuffledOptions = [...options].sort(() => Math.random() - 0.5);
  return { a, b, op: op.symbol, opAr: op.ar, answer, options: shuffledOptions };
}

const TOTAL_QUESTIONS = 10;
const TIME_PER_QUESTION = 15;

export default function MathQuiz() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [question, setQuestion] = useState<Question>(generateQuestion);
  const [questionNum, setQuestionNum] = useState(1);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [completed, setCompleted] = useState(false);
  const [answered, setAnswered] = useState(false);

  const resetGame = useCallback(() => {
    setQuestion(generateQuestion());
    setQuestionNum(1);
    setScore(0);
    setFeedback(null);
    setTimeLeft(TIME_PER_QUESTION);
    setCompleted(false);
    setAnswered(false);
  }, []);

  useEffect(() => {
    if (completed || answered) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Time's up - treat as wrong
          setFeedback('wrong');
          setAnswered(true);
          setTimeout(() => nextQuestion(), 1200);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [completed, answered, questionNum]);

  const nextQuestion = useCallback(() => {
    if (questionNum >= TOTAL_QUESTIONS) {
      setCompleted(true);
      return;
    }
    setQuestion(generateQuestion());
    setQuestionNum(n => n + 1);
    setFeedback(null);
    setTimeLeft(TIME_PER_QUESTION);
    setAnswered(false);
  }, [questionNum]);

  const handleAnswer = (selected: number) => {
    if (answered) return;
    setAnswered(true);
    if (selected === question.answer) {
      setScore(s => s + 1);
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
    setTimeout(() => nextQuestion(), 1200);
  };

  const displayNum = (n: number) => isAr ? ARABIC_NUM(n) : String(n);

  if (completed) {
    return (
      <div className="game-area">
        <div className="game-completed">
          <h2>🎉 {t('completed')}</h2>
          <p>{t('finalScore')}: {score}/{TOTAL_QUESTIONS}</p>
          <p>{t('questionsAnswered')}: {TOTAL_QUESTIONS}</p>
          <button onClick={resetGame} style={{ marginTop: '1rem' }}>
            {t('playAgain')}
          </button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="game-area">
      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('score')}:</span>
          <span className="game-stat-value">{score}/{TOTAL_QUESTIONS}</span>
        </div>
        <div className="game-stat">
          <span className="game-stat-label">{t('time')}:</span>
          <span className="game-stat-value">{timeLeft} {t('secondsLeft')}</span>
        </div>
        <div className="game-stat">
          <span className="game-stat-label">{isAr ? 'س' : 'Q'}:</span>
          <span className="game-stat-value">{questionNum}/{TOTAL_QUESTIONS}</span>
        </div>
      </div>

      <div className="math-question">
        {t('question')}: {displayNum(question.a)} {isAr ? question.opAr : question.op} {displayNum(question.b)} = ?
      </div>

      {feedback && (
        <div className={`math-feedback ${feedback}`}>
          {feedback === 'correct' ? t('correct') : t('wrong')}
        </div>
      )}

      <div className="math-options">
        {question.options.map((opt, i) => (
          <button
            key={i}
            className={`math-option-btn ${
              answered && opt === question.answer ? 'correct' : ''
            } ${
              answered && feedback === 'wrong' && opt !== question.answer ? 'wrong' : ''
            }`}
            onClick={() => handleAnswer(opt)}
            disabled={answered}
          >
            {displayNum(opt)}
          </button>
        ))}
      </div>
    </div>
  );
}
