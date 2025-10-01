let quizData = {
    username: '',
    category: '9',
    difficulty: 'medium',
    questionCount: 10,
    questions: [],
    currentQuestion: 0,
    score: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    timeRemaining: 30,
    timerInterval: null,
    startTime: null,
    totalTime: 0
};


const welcomeScreen = document.getElementById('welcomeScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');
const loadingOverlay = document.getElementById('loadingOverlay');


const usernameInput = document.getElementById('username');
const categorySelect = document.getElementById('category');
const difficultySelect = document.getElementById('difficulty');
const questionCountSelect = document.getElementById('questionCount');
const startBtn = document.getElementById('startBtn');

const displayName = document.getElementById('displayName');
const questionNumber = document.getElementById('questionNumber');
const currentScore = document.getElementById('currentScore');
const timerDisplay = document.getElementById('timer');
const progressFill = document.getElementById('progressFill');
const questionElement = document.getElementById('question');
const optionsContainer = document.getElementById('optionsContainer');
const nextBtn = document.getElementById('nextBtn');


const resultName = document.getElementById('resultName');
const finalScore = document.getElementById('finalScore');
const totalQuestions = document.getElementById('totalQuestions');
const percentage = document.getElementById('percentage');
const correctAnswersDisplay = document.getElementById('correctAnswers');
const wrongAnswersDisplay = document.getElementById('wrongAnswers');
const timeTaken = document.getElementById('timeTaken');
const performanceMessage = document.getElementById('performanceMessage');
const retryBtn = document.getElementById('retryBtn');
const newQuizBtn = document.getElementById('newQuizBtn');


startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', nextQuestion);
retryBtn.addEventListener('click', retryQuiz);
newQuizBtn.addEventListener('click', newQuiz);


function init() {
    showScreen('welcome');
}


function showScreen(screen) {
    welcomeScreen.classList.remove('active');
    quizScreen.classList.remove('active');
    resultsScreen.classList.remove('active');
    
    if (screen === 'welcome') {
        welcomeScreen.classList.add('active');
    } else if (screen === 'quiz') {
        quizScreen.classList.add('active');
    } else if (screen === 'results') {
        resultsScreen.classList.add('active');
    }
}

async function startQuiz() {
    const username = usernameInput.value.trim();
    
    if (!username) {
        alert('Please enter your name!');
        return;
    }
    
    quizData.username = username;
    quizData.category = categorySelect.value;
    quizData.difficulty = difficultySelect.value;
    quizData.questionCount = parseInt(questionCountSelect.value);
    
    
    quizData.currentQuestion = 0;
    quizData.score = 0;
    quizData.correctAnswers = 0;
    quizData.wrongAnswers = 0;
    quizData.startTime = Date.now();
    
    
    loadingOverlay.classList.add('active');
    
    
    try {
        await fetchQuestions();
        loadingOverlay.classList.remove('active');
        showScreen('quiz');
        displayName.textContent = quizData.username;
        loadQuestion();
    } catch (error) {
        loadingOverlay.classList.remove('active');
        alert('Error loading questions. Please try again!');
        console.error(error);
    }
}

async function fetchQuestions() {
    const url = `https://opentdb.com/api.php?amount=${quizData.questionCount}&category=${quizData.category}&difficulty=${quizData.difficulty}&type=multiple`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.response_code !== 0) {
        throw new Error('Failed to fetch questions');
    }
    
    
    quizData.questions = data.results.map(q => {
        const options = [...q.incorrect_answers, q.correct_answer];

        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }
        
        return {
            question: decodeHTML(q.question),
            options: options.map(opt => decodeHTML(opt)),
            correctAnswer: decodeHTML(q.correct_answer),
            selectedAnswer: null
        };
    });
}


function decodeHTML(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}


function loadQuestion() {
    const current = quizData.questions[quizData.currentQuestion];
    
    
    questionNumber.textContent = `${quizData.currentQuestion + 1}/${quizData.questionCount}`;
    

    const progress = ((quizData.currentQuestion) / quizData.questionCount) * 100;
    progressFill.style.width = `${progress}%`;

    questionElement.textContent = current.question;
    
    
    optionsContainer.innerHTML = '';
    current.options.forEach((option, index) => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'option';
        optionBtn.textContent = option;
        optionBtn.addEventListener('click', () => selectAnswer(option, optionBtn));
        optionsContainer.appendChild(optionBtn);
    });
    
    
    nextBtn.style.display = 'none';
    
    
    startTimer();
}

function selectAnswer(selectedOption, selectedBtn) {
    const current = quizData.questions[quizData.currentQuestion];
    
    
    if (current.selectedAnswer !== null) return
    clearInterval(quizData.timerInterval);
    
    current.selectedAnswer = selectedOption;
    
    const isCorrect = selectedOption === current.correctAnswer;
    
    
    const allOptions = optionsContainer.querySelectorAll('.option');
    allOptions.forEach(opt => {
        opt.classList.add('disabled');
        
        
        if (opt.textContent === current.correctAnswer) {
            opt.classList.add('correct');
        }
    });
    
    
    if (isCorrect) {
        selectedBtn.classList.add('correct');
        quizData.score += 10;
        quizData.correctAnswers++;
        currentScore.textContent = quizData.score;
    } else {
        selectedBtn.classList.add('wrong');
        quizData.wrongAnswers++;
    }
    
    
    nextBtn.style.display = 'block';
}


function startTimer() {
    quizData.timeRemaining = 30;
    timerDisplay.textContent = quizData.timeRemaining;
    
    quizData.timerInterval = setInterval(() => {
        quizData.timeRemaining--;
        timerDisplay.textContent = quizData.timeRemaining;
        
        
        if (quizData.timeRemaining <= 10) {
            timerDisplay.style.color = '#ef4444';
        } else {
            timerDisplay.style.color = 'white';
        }
        
        if (quizData.timeRemaining <= 0) {
            clearInterval(quizData.timerInterval);
            autoSelectWrongAnswer();
        }
    }, 1000);
}


function autoSelectWrongAnswer() {
    const current = quizData.questions[quizData.currentQuestion];
    
    if (current.selectedAnswer !== null) return;
    
    current.selectedAnswer = 'timeout';
    quizData.wrongAnswers++;
    
    
    const allOptions = optionsContainer.querySelectorAll('.option');
    allOptions.forEach(opt => {
        opt.classList.add('disabled');
        if (opt.textContent === current.correctAnswer) {
            opt.classList.add('correct');
        }
    });
    
    
    nextBtn.style.display = 'block';
}


function nextQuestion() {
    quizData.currentQuestion++;
    
    if (quizData.currentQuestion < quizData.questionCount) {
        loadQuestion();
    } else {
        showResults();
    }
}


function showResults() {
    clearInterval(quizData.timerInterval);
    
    
    quizData.totalTime = Math.floor((Date.now() - quizData.startTime) / 1000);
    

    progressFill.style.width = '100%';
    
    
    resultName.textContent = `Great job, ${quizData.username}!`;
    finalScore.textContent = quizData.score;
    totalQuestions.textContent = `/${quizData.questionCount * 10}`;
    
    const percentScore = Math.round((quizData.score / (quizData.questionCount * 10)) * 100);
    percentage.textContent = `${percentScore}%`;
    
    correctAnswersDisplay.textContent = quizData.correctAnswers;
    wrongAnswersDisplay.textContent = quizData.wrongAnswers;
    
    const minutes = Math.floor(quizData.totalTime / 60);
    const seconds = quizData.totalTime % 60;
    timeTaken.textContent = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
    
    
    let message = '';
    if (percentScore >= 90) {
        message = '🏆 Outstanding! You\'re a quiz master!';
    } else if (percentScore >= 70) {
        message = '🌟 Great job! Well done!';
    } else if (percentScore >= 50) {
        message = '👍 Good effort! Keep practicing!';
    } else {
        message = '💪 Don\'t give up! Try again!';
    }
    performanceMessage.textContent = message;
    
    showScreen('results');
}


function retryQuiz() {
    startQuiz();
}

function newQuiz() {
    showScreen('welcome');
    usernameInput.value = quizData.username;
}

init();