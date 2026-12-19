'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, Loader, RotateCcw } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function QuizInterface() {
  const { user } = useAuth()  // ← ADDED THIS!
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [numQuestions, setNumQuestions] = useState(5)
  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [score, setScore] = useState(0)
  const [answeredQuestions, setAnsweredQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)

  const startQuiz = async () => {
    if (!topic.trim()) return

    setLoading(true)
    try {
      console.log('Starting quiz for topic:', topic)
      
      const response = await fetch('/api/generate-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, numQuestions, difficulty })
      })

      const data = await response.json()
      console.log('API Response:', data)
      
      if (data.success && data.questions) {
        console.log('Questions generated:', data.questions.length)
        setQuestions(data.questions)
        setQuizStarted(true)
        setCurrentQuestion(0)
        setScore(0)
        setAnsweredQuestions([])
      } else {
        console.error('No questions in response')
        alert('Failed to generate questions. Please try again.')
      }
    } catch (error) {
      console.error('Quiz generation error:', error)
      alert('Error generating quiz. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (answerIndex) => {
    if (showExplanation) return

    setSelectedAnswer(answerIndex)
    setShowExplanation(true)

    const isCorrect = answerIndex === questions[currentQuestion].correctAnswer
    if (isCorrect) {
      setScore(score + 1)
    }

    setAnsweredQuestions([...answeredQuestions, {
      question: currentQuestion,
      selectedAnswer: answerIndex,
      correct: isCorrect
    }])

    // Check if this is the last question
    if (currentQuestion === questions.length - 1) {
      // Quiz is complete, save results
      setTimeout(() => {
        saveQuizResults()
      }, 1000)
    }
  }

  const saveQuizResults = async () => {
    try {
      console.log('=== SAVING QUIZ RESULTS ===')
      console.log('User:', user)
      console.log('Score:', score)
      
      const { supabase } = await import('@/lib/supabase')
      
      if (!user || !user.id) {
        console.error('❌ No user found!')
        return
      }
      
      const finalScore = score + (selectedAnswer === questions[currentQuestion].correctAnswer ? 1 : 0)
      
      const { data, error } = await supabase.from('quiz_results').insert({
        user_id: user.id,
        topic_id: null,
        score: finalScore,
        total_questions: questions.length,
        answers: JSON.stringify(answeredQuestions)
      })
      
      if (error) {
        console.error('❌ Database error:', error)
      } else {
        console.log('✅ Quiz saved!', data)
      }
      
    } catch (error) {
      console.error('❌ Error saving quiz results:', error)
    }
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const resetQuiz = () => {
    setQuizStarted(false)
    setQuestions([])
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setScore(0)
    setAnsweredQuestions([])
  }

  if (!quizStarted) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          MCQ Practice
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Data Structures, Operating Systems"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Questions
            </label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['easy', 'medium', 'hard', 'sppu'].map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`px-4 py-2 rounded-lg capitalize transition ${
                    difficulty === level
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level === 'sppu' ? 'SPPU Style' : level}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startQuiz}
            disabled={loading || !topic.trim()}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="animate-spin" size={20} />
                Generating Questions...
              </>
            ) : (
              'Start Quiz'
            )}
          </button>
        </div>
      </div>
    )
  }

  // Check if questions loaded
  if (!questions || questions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-red-600 mb-4">
          No Questions Generated
        </h2>
        <p className="text-gray-600 mb-4">
          Failed to generate questions. Please try again with a different topic.
        </p>
        <button
          onClick={resetQuiz}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]

  if (!currentQ) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <p>Loading question...</p>
      </div>
    )
  }

  const isQuizComplete = currentQuestion === questions.length - 1 && showExplanation

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quiz: {topic}</h2>
          <p className="text-sm text-gray-600">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Score</p>
          <p className="text-2xl font-bold text-blue-600">
            {score}/{questions.length}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {currentQ.question}
        </h3>

        <div className="space-y-3">
          {currentQ.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrect = index === currentQ.correctAnswer
            const showResult = showExplanation

            let buttonClass = 'w-full text-left px-4 py-3 rounded-lg border-2 transition '
            
            if (showResult) {
              if (isCorrect) {
                buttonClass += 'border-green-500 bg-green-50'
              } else if (isSelected && !isCorrect) {
                buttonClass += 'border-red-500 bg-red-50'
              } else {
                buttonClass += 'border-gray-200 bg-gray-50'
              }
            } else {
              buttonClass += isSelected
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-blue-300 hover:bg-blue-50'
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={showExplanation}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showResult && isCorrect && (
                    <CheckCircle className="text-green-600" size={20} />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="text-red-600" size={20} />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-gray-900 mb-2">Explanation:</h4>
          <p className="text-gray-700">{currentQ.explanation}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-4">
        {isQuizComplete ? (
          <button
            onClick={resetQuiz}
            className="flex-1 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2"
          >
            <RotateCcw size={20} />
            Start New Quiz
          </button>
        ) : showExplanation ? (
          <button
            onClick={nextQuestion}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Next Question →
          </button>
        ) : (
          <div className="flex-1 text-center text-gray-600 py-3">
            Select an answer to continue
          </div>
        )}
      </div>

      {/* Final Score */}
      {isQuizComplete && (
        <div className="mt-6 p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white text-center">
          <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
          <p className="text-4xl font-bold mb-2">
            {score}/{questions.length}
          </p>
          <p className="text-lg">
            {score / questions.length >= 0.8
              ? '🎉 Excellent work!'
              : score / questions.length >= 0.6
              ? '👍 Good job!'
              : '💪 Keep practicing!'}
          </p>
        </div>
      )}
    </div>
  )
}