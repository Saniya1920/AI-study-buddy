'use client'

import { useState } from 'react'
import { Brain, Lightbulb, AlertCircle, BookOpen, Loader } from 'lucide-react'

export default function TopicExplainer() {
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('simple')
  const [explanation, setExplanation] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleExplain = async () => {
    if (!topic.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty })
      })

      const data = await response.json()
      if (data.success) {
        setExplanation(data.explanation)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Topic Explainer
      </h2>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What do you want to learn?
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Pointers in C, Normalization in DBMS"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty Level
          </label>
          <div className="flex gap-2">
            {['simple', 'medium', 'detailed'].map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-4 py-2 rounded-lg capitalize transition ${
                  difficulty === level
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleExplain}
          disabled={loading || !topic.trim()}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="animate-spin" size={20} />
              Explaining...
            </>
          ) : (
            <>
              <Brain size={20} />
              Explain This Topic
            </>
          )}
        </button>
      </div>

      {explanation && (
        <div className="space-y-4 border-t pt-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <BookOpen className="text-blue-600 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Explanation</h3>
                <p className="text-gray-700">{explanation.explanation}</p>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Lightbulb className="text-purple-600 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Real-World Analogy</h3>
                <p className="text-gray-700">{explanation.analogy}</p>
              </div>
            </div>
          </div>

          {explanation.keyPoints && explanation.keyPoints.length > 0 && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Key Points to Remember</h3>
              <ul className="list-disc list-inside space-y-1">
                {explanation.keyPoints.map((point, index) => (
                  <li key={index} className="text-gray-700">{point}</li>
                ))}
              </ul>
            </div>
          )}

          {explanation.misconceptions && explanation.misconceptions.length > 0 && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Common Misconceptions</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {explanation.misconceptions.map((item, index) => (
                      <li key={index} className="text-gray-700">{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {explanation.example && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Example</h3>
              <p className="text-gray-700 font-mono text-sm whitespace-pre-wrap">
                {explanation.example}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}