import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface Question {
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr: string;
  explanationEn: string;
}

const ALL_QUESTIONS: Question[] = [
  {
    questionAr: 'ما هي أكبر دولة في منطقة الخليج العربي من حيث المساحة؟',
    questionEn: 'Which is the largest Gulf Arab state by area?',
    optionsAr: ['السعودية', 'الإمارات', 'قطر', 'عمان'],
    optionsEn: ['Saudi Arabia', 'UAE', 'Qatar', 'Oman'],
    correctIndex: 0,
    explanationAr: 'المملكة العربية السعودية هي أكبر دولة في الخليج العربي بمساحة تتجاوز مليونين كيلومتر مربع.',
    explanationEn: 'Saudi Arabia is the largest Gulf state with an area exceeding 2 million square kilometers.',
  },
  {
    questionAr: 'ما هي العملة الرسمية للكويت؟',
    questionEn: 'What is the official currency of Kuwait?',
    optionsAr: ['الدينار', 'الريال', 'الدولار', 'الجنيه'],
    optionsEn: ['Dinar', 'Riyal', 'Dollar', 'Pound'],
    correctIndex: 0,
    explanationAr: 'الدينار الكويتي هو العملة الرسمية للكويت ويُعد من أعلى العملات قيمة في العالم.',
    explanationEn: 'The Kuwaiti Dinar is the official currency of Kuwait and is one of the highest-valued currencies in the world.',
  },
  {
    questionAr: 'في أي دولة خليجية يقع مدينة دبي؟',
    questionEn: 'In which Gulf state is Dubai located?',
    optionsAr: ['الإمارات', 'قطر', 'البحرين', 'السعودية'],
    optionsEn: ['UAE', 'Qatar', 'Bahrain', 'Saudi Arabia'],
    correctIndex: 0,
    explanationAr: 'دبي هي واحدة من الإمارات السبع التي تشكل دولة الإمارات العربية المتحدة.',
    explanationEn: 'Dubai is one of the seven emirates that form the United Arab Emirates.',
  },
  {
    questionAr: 'ما هو أطول جسر في العالم يربط البحرين بالسعودية؟',
    questionEn: 'What is the longest bridge in the world connecting Bahrain to Saudi Arabia?',
    optionsAr: ['جسر الملك فهد', 'جسر هونغ كونغ', 'جسر بحر عمان', 'جسر الخليج'],
    optionsEn: ['King Fahd Bridge', 'Hong Kong Bridge', 'Gulf of Oman Bridge', 'Gulf Bridge'],
    correctIndex: 0,
    explanationAr: 'جسر الملك فهد يربط البحرين بالسعودية ويبلغ طوله خمسة وعشرين كيلومتراً.',
    explanationEn: 'The King Fahd Bridge connects Bahrain to Saudi Arabia and spans 25 kilometers.',
  },
  {
    questionAr: 'ما هي الدولة الخليجية التي لا تشارك في حدود برية مع أي دولة خليجية أخرى؟',
    questionEn: 'Which Gulf state has no land border with any other Gulf state?',
    optionsAr: ['قطر', 'البحرين', 'السعودية', 'عمان'],
    optionsEn: ['Qatar', 'Bahrain', 'Saudi Arabia', 'Oman'],
    correctIndex: 1,
    explanationAr: 'البحرين هي دولة جزرية ولا تشارك في حدود برية مع أي دولة خليجية أخرى.',
    explanationEn: 'Bahrain is an island nation and has no land border with any other Gulf state.',
  },
  {
    questionAr: 'ما هو الطبق الوطني في السعودية والإمارات؟',
    questionEn: 'What is the national dish in Saudi Arabia and the UAE?',
    optionsAr: ['الكبسة', 'المنسف', 'المشاوي', 'الفلافل'],
    optionsEn: ['Kabsa', 'Mansaf', 'Grilled meats', 'Falafel'],
    correctIndex: 0,
    explanationAr: 'الكبسة هي الطبق الوطني في السعودية والإمارات، وهي وجبة أرز مع لحم أو دجاج ومكونات متعددة.',
    explanationEn: 'Kabsa is the national dish of Saudi Arabia and the UAE, a rice dish with meat or chicken and spices.',
  },
  {
    questionAr: 'أين يقع مسجد الشيخ زايد الكبير؟',
    questionEn: 'Where is the Sheikh Zayed Grand Mosque located?',
    optionsAr: ['أبوظبي', 'دبي', 'الشارقة', 'عجمان'],
    optionsEn: ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman'],
    correctIndex: 0,
    explanationAr: 'مسجد الشيخ زايد الكبير يقع في أبوظبي وهو أحد أكبر المساجد في العالم.',
    explanationEn: 'The Sheikh Zayed Grand Mosque is located in Abu Dhabi and is one of the largest mosques in the world.',
  },
  {
    questionAr: 'ما هي اللغة الرسمية في جميع الدول الخليجية؟',
    questionEn: 'What is the official language in all Gulf states?',
    optionsAr: ['العربية', 'الإنجليزية', 'الفرنسية', 'الفارسية'],
    optionsEn: ['Arabic', 'English', 'French', 'Persian'],
    correctIndex: 0,
    explanationAr: 'العربية هي اللغة الرسمية في جميع الدول الخليجية الست.',
    explanationEn: 'Arabic is the official language in all six Gulf states.',
  },
  {
    questionAr: 'ما هو أكبر ميناء بحري في الخليج العربي؟',
    questionEn: 'What is the largest seaport in the Gulf?',
    optionsAr: ['ميناء جبل علي', 'ميناء الدوحة', 'ميناء مسقط', 'ميناء الكويت'],
    optionsEn: ['Jebel Ali Port', 'Doha Port', 'Muscat Port', 'Kuwait Port'],
    correctIndex: 0,
    explanationAr: 'ميناء جبل علي في دبي هو أكبر ميناء بحري في الخليج العربي وأحد أكبر الموانئ في العالم.',
    explanationEn: 'Jebel Ali Port in Dubai is the largest seaport in the Gulf and one of the largest in the world.',
  },
  {
    questionAr: 'ما هي عمان المعروفة بها من حيث التضاريس؟',
    questionEn: 'What is Oman known for in terms of terrain?',
    optionsAr: ['الجبال والوديان', 'الصحاري فقط', 'الجزر فقط', 'السهول فقط'],
    optionsEn: ['Mountains and valleys', 'Only deserts', 'Only islands', 'Only plains'],
    correctIndex: 0,
    explanationAr: 'عمان تتميز بتضاريس متنوعة تشمل جبال الحجر ووديان كثيرة بالإضافة إلى الصحاري.',
    explanationEn: 'Oman features diverse terrain including the Hajar Mountains and many valleys besides deserts.',
  },
  {
    questionAr: 'كم عدد الإمارات في دولة الإمارات العربية المتحدة؟',
    questionEn: 'How many emirates make up the UAE?',
    optionsAr: ['٧', '٥', '٦', '٨'],
    optionsEn: ['7', '5', '6', '8'],
    correctIndex: 0,
    explanationAr: 'دولة الإمارات العربية المتحدة تتكون من سبع إمارات: أبوظبي، دبي، الشارقة، عجمان، أم القيوين، رأس الخيمة، والفجيرة.',
    explanationEn: 'The UAE consists of seven emirates: Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, and Fujairah.',
  },
  {
    questionAr: 'ما هو حقل الغاز الطبيعي الكبير الذي اكتُشف في قطر؟',
    questionEn: 'What is the large natural gas field discovered in Qatar?',
    optionsAr: ['حقل الدحن', 'حقل الشمال', 'حقل عين دار', 'حقل الغوار'],
    optionsEn: ['Dukhan Field', 'North Field', 'Ain Dar Field', 'Ghawar Field'],
    correctIndex: 1,
    explanationAr: 'حقل الشمال في قطر هو أكبر حقل غاز طبيعي في العالم.',
    explanationEn: 'The North Field in Qatar is the largest natural gas field in the world.',
  },
  {
    questionAr: 'ما هو المشروب التقليدي الذي يُقدم في الخليج؟',
    questionEn: 'What is the traditional drink served in the Gulf?',
    optionsAr: ['القهوة العربية', 'الشاي الأخضر', 'الكرك', 'الماء'],
    optionsEn: ['Arabic Coffee', 'Green Tea', 'Karak Chai', 'Water'],
    correctIndex: 2,
    explanationAr: 'الكرك أو الشاي الكرك هو المشروب التقليدي الشائع في دول الخليج وخاصة الإمارات وقطر.',
    explanationEn: 'Karak chai is the traditional tea widely consumed in Gulf states, especially the UAE and Qatar.',
  },
  {
    questionAr: 'ما هي رياضة الفروسية التقليدية في الخليج؟',
    questionEn: 'What is the traditional equestrian sport in the Gulf?',
    optionsAr: ['سباق الخيل', 'الجري', 'الرماية', 'المصارعة'],
    optionsEn: ['Horse racing', 'Running', 'Archery', 'Wrestling'],
    correctIndex: 0,
    explanationAr: 'سباق الخيل هو رياضة تقليدية عريقة في دول الخليج العربي.',
    explanationEn: 'Horse racing is a traditional and historic sport in the Gulf Arab states.',
  },
  {
    questionAr: 'أين يقع المتحف الوطني في قطر؟',
    questionEn: 'Where is the National Museum of Qatar located?',
    optionsAr: ['الدوحة', 'الوكرة', 'الخور', 'مسيعيد'],
    optionsEn: ['Doha', 'Al Wakrah', 'Al Khor', 'Mesaieed'],
    correctIndex: 0,
    explanationAr: 'المتحف الوطني في قطر يقع في الدوحة وله تصميم مميز يشبه زهرة الصبار.',
    explanationEn: 'The National Museum of Qatar is located in Doha with a distinctive desert rose-inspired design.',
  },
  {
    questionAr: 'ما هو أقدم بيت تجاري في البحرين؟',
    questionEn: 'What is the oldest merchant house in Bahrain?',
    optionsAr: ['بيت سيادي', 'بيت الشيخ', 'بيت المعارف', 'بيت التجارة'],
    optionsEn: ['Siadi House', 'Sheikh House', 'Knowledge House', 'Trade House'],
    correctIndex: 0,
    explanationAr: 'بيت سيادي في محرفة المحدثة هو أقدم بيت تجاري في البحرين.',
    explanationEn: 'Siadi House in Muharraq is the oldest merchant house in Bahrain.',
  },
  {
    questionAr: 'ما هو الحي التراثي في الشارقة؟',
    questionEn: 'What is the heritage area in Sharjah?',
    optionsAr: ['حي التراث', 'حي الأدب', 'حي الفنون', 'حي الصناعة'],
    optionsEn: ['Heritage Area', 'Literature Quarter', 'Arts Quarter', 'Industry Quarter'],
    correctIndex: 0,
    explanationAr: 'حي التراث في الشارقة هو منطقة تاريخية تعرض التراث الإماراتي القديم.',
    explanationEn: 'The Heritage Area in Sharjah is a historic district showcasing ancient Emirati heritage.',
  },
  {
    questionAr: 'ما هي أكبر جزيرة في الخليج العربي؟',
    questionEn: 'What is the largest island in the Gulf?',
    optionsAr: ['جزيرة البحرين', 'جزيرة دارين', 'جزيرة قشم', 'جزيرة فيلكا'],
    optionsEn: ['Bahrain Island', 'Darin Island', 'Qeshm Island', 'Failaka Island'],
    correctIndex: 2,
    explanationAr: 'جزيرة قشم هي أكبر جزيرة في الخليج العربي وتقع في عمان.',
    explanationEn: 'Qeshm Island is the largest island in the Gulf, located in Oman.',
  },
  {
    questionAr: 'ما هي أكبر شركة نفطية في السعودية؟',
    questionEn: 'What is the largest oil company in Saudi Arabia?',
    optionsAr: ['أرامكو', 'سابك', 'بترومين', 'شركة نفط الكويت'],
    optionsEn: ['Aramco', 'SABIC', 'Petromin', 'Kuwait Oil Company'],
    correctIndex: 0,
    explanationAr: 'أرامكو السعودية هي أكبر شركة نفط في العالم.',
    explanationEn: 'Saudi Aramco is the largest oil company in the world.',
  },
  {
    questionAr: 'ما هو العيد الوطني في الإمارات؟',
    questionEn: 'What is the UAE National Day?',
    optionsAr: ['٢ ديسمبر', '١ ديسمبر', '٣ ديسمبر', '٢٥ ديسمبر'],
    optionsEn: ['December 2', 'December 1', 'December 3', 'December 25'],
    correctIndex: 0,
    explanationAr: 'العيد الوطني في الإمارات هو ٢ ديسمبر، يوم تأسيس الاتحاد في عام ١٩٧١.',
    explanationEn: 'The UAE National Day is December 2, marking the formation of the union in 1971.',
  },
];

const QUESTIONS_PER_ROUND = 10;
const POINTS_PER_QUESTION = 10;

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function GulfQuiz() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [questions, setQuestions] = useState(() => shuffleArray(ALL_QUESTIONS).slice(0, QUESTIONS_PER_ROUND));
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [completed, setCompleted] = useState(false);

  const resetGame = useCallback(() => {
    setQuestions(shuffleArray(ALL_QUESTIONS).slice(0, QUESTIONS_PER_ROUND));
    setCurrentQ(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setCompleted(false);
  }, []);

  const handleAnswer = (index: number) => {
    if (answered) return;
    setSelected(index);
    setAnswered(true);
    if (index === questions[currentQ].correctIndex) {
      setScore(s => s + POINTS_PER_QUESTION);
    }
  };

  const nextQuestion = () => {
    if (currentQ + 1 >= QUESTIONS_PER_ROUND) {
      setCompleted(true);
    } else {
      setCurrentQ(c => c + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  const getRating = () => {
    const max = QUESTIONS_PER_ROUND * POINTS_PER_QUESTION;
    const pct = score / max;
    if (pct >= 0.9) return t('quizExcellent');
    if (pct >= 0.7) return t('quizGood');
    if (pct >= 0.5) return t('quizAverage');
    return t('quizPoor');
  };

  const q = questions[currentQ];

  if (completed) {
    return (
      <div className="game-area">
        <div className="game-completed">
          <h2>🏆 {getRating()}</h2>
          <p>{t('finalScore')}: {score}/{QUESTIONS_PER_ROUND * POINTS_PER_QUESTION}</p>
          <p>{t('questionsAnswered')}: {QUESTIONS_PER_ROUND}</p>
          <button onClick={resetGame} style={{ marginTop: '1rem' }}>{t('playAgain')}</button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="game-area">
      {/* Game Intro */}
      <div className="game-intro-section">
        <h3 className="game-intro-title">{t('gameIntro')}</h3>
        <p className="game-intro-text">{t('gulfQuizIntro')}</p>
        <h3 className="game-intro-title">{t('howToPlay')}</h3>
        <p className="game-intro-text">{t('gulfQuizHowToPlay')}</p>
      </div>

      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('score')}:</span>
          <span className="game-stat-value">{score}</span>
        </div>
        <div className="game-stat">
          <span className="game-stat-label">{isAr ? 'س' : 'Q'}:</span>
          <span className="game-stat-value">{currentQ + 1}/{QUESTIONS_PER_ROUND}</span>
        </div>
      </div>

      <div className="quiz-question">
        {isAr ? q.questionAr : q.questionEn}
      </div>

      <div className="quiz-options">
        {(isAr ? q.optionsAr : q.optionsEn).map((option, index) => {
          let className = 'quiz-option-btn';
          if (answered) {
            if (index === q.correctIndex) className += ' quiz-option-correct';
            else if (index === selected) className += ' quiz-option-wrong';
          } else if (selected === index) {
            className += ' quiz-option-selected';
          }
          return (
            <button
              key={index}
              className={className}
              onClick={() => handleAnswer(index)}
              disabled={answered}
            >
              {option}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="quiz-explanation">
          <strong>{t('quizExplanation')}:</strong> {isAr ? q.explanationAr : q.explanationEn}
          <div style={{ marginTop: '1rem' }}>
            <button onClick={nextQuestion}>
              {currentQ + 1 >= QUESTIONS_PER_ROUND ? t('finalScore') : t('nextQuestion')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
