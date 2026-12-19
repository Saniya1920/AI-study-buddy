'use client'

import { FileText, Brain, TrendingUp, Clock } from 'lucide-react'

export default function StatisticsCard({ statistics, loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const stats = [
    {
      icon: <FileText className="h-6 w-6 text-blue-600" />,
      label: 'Documents',
      value: statistics?.totalDocuments || 0,
      color: 'bg-blue-50'
    },
    {
      icon: <Brain className="h-6 w-6 text-purple-600" />,
      label: 'Quizzes Taken',
      value: statistics?.totalQuizzes || 0,
      color: 'bg-purple-50'
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-green-600" />,
      label: 'Average Score',
      value: `${statistics?.averageScore || 0}%`,
      color: 'bg-green-50'
    },
    {
      icon: <Clock className="h-6 w-6 text-orange-600" />,
      label: 'Total Questions',
      value: statistics?.totalPossible || 0,
      color: 'bg-orange-50'
    }
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Your Statistics
      </h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`${stat.color} rounded-lg p-4 transition hover:shadow-md`}
          >
            <div className="flex items-center justify-between mb-2">
              {stat.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stat.value}
            </div>
            <div className="text-sm text-gray-600">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}