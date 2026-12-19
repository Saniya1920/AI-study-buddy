'use client'

import { useState } from 'react'
import { Upload, CheckCircle, XCircle, Loader } from 'lucide-react'

export default function FileUpload({ userId, onUploadComplete }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file')
      return
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('File size must be less than 10MB')
      return
    }

    setError('')
    setSuccess(false)
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', userId)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      setSuccess(true)
      if (onUploadComplete) {
        onUploadComplete(data)
      }

      // Reset after 2 seconds
      setTimeout(() => {
        setSuccess(false)
      }, 2000)

    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-8 border-2 border-dashed border-gray-300 hover:border-blue-500 transition">
      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
        id="file-upload"
        disabled={uploading}
      />
      
      <label
        htmlFor="file-upload"
        className="cursor-pointer flex flex-col items-center"
      >
        {uploading ? (
          <Loader className="h-12 w-12 text-blue-600 animate-spin mb-4" />
        ) : success ? (
          <CheckCircle className="h-12 w-12 text-green-600 mb-4" />
        ) : error ? (
          <XCircle className="h-12 w-12 text-red-600 mb-4" />
        ) : (
          <Upload className="h-12 w-12 text-gray-400 mb-4" />
        )}

        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {uploading ? 'Analyzing...' : success ? 'Upload Complete!' : 'Upload Study Material'}
        </h3>
        
        <p className="text-gray-600 mb-4">
          {uploading 
            ? 'AI is analyzing your document...' 
            : 'PDF files only, max 10MB'}
        </p>

        {!uploading && !success && (
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
            Choose File
          </button>
        )}

        {error && (
          <div className="mt-4 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}
      </label>
    </div>
  )
}