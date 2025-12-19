'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { examQuestions } from '@/lib/data';

export default function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  
  // Get the question ID from URL
  const resolvedParams = use(params);
  const questionId = resolvedParams.id;
  
  // Find the existing question
  const existingQuestion = examQuestions.find(q => q.id === questionId);
  
  // If question not found, show error
  if (!existingQuestion) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Question Not Found</h1>
          <p className="text-gray-600 mb-4">The question with ID "{questionId}" does not exist.</p>
          <Link href="/admin/questions">
            <button className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900">
              Back to Questions
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    courseId: existingQuestion.courseId,
    block: existingQuestion.block,
    topic: existingQuestion.topic,
    stem: existingQuestion.stem,
    options: existingQuestion.options,
    correctAnswer: existingQuestion.correctAnswer,
    explanation: existingQuestion.explanation,
    difficulty: existingQuestion.difficulty,
    imagePath: existingQuestion.imagePath || '',
    videoUrl: existingQuestion.videoUrl || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.topic.trim()) newErrors.topic = 'Topic is required';
    if (!formData.stem.trim()) newErrors.stem = 'Question stem is required';
    
    formData.options.forEach((opt, idx) => {
      if (!opt.trim()) newErrors[`option${idx}`] = `Option ${String.fromCharCode(65 + idx)} is required`;
    });

    if (!formData.correctAnswer) newErrors.correctAnswer = 'Please select the correct answer';
    if (!formData.explanation.trim()) newErrors.explanation = 'Explanation is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('Please fix the errors in the form');
      return;
    }

    setSaving(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const updatedQuestion = {
      id: questionId,
      ...formData,
      createdBy: existingQuestion.createdBy,
      createdAt: existingQuestion.createdAt,
      updatedAt: new Date(),
    };

    console.log('Updated Question:', updatedQuestion);
    
    alert('Question updated successfully!');
    router.push('/admin/questions');
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/admin/questions" className="text-2xl font-bold text-amber-800">
              ZESAB Admin
            </Link>
            <Link href="/admin/questions">
              <button className="px-4 py-2 text-sm text-gray-700 hover:text-amber-800 font-medium">
                ← Back to Questions
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Edit Question: {questionId}
          </h1>
          <p className="text-gray-600">Update existing USMLE practice question</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
          {/* Course Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Course *
            </label>
            <select
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            >
              <option value="step1">USMLE Step 1</option>
              <option value="step2ck">USMLE Step 2 CK</option>
              <option value="step3">USMLE Step 3</option>
            </select>
          </div>

          {/* Block and Topic */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Block Number
              </label>
              <input
                type="number"
                value={formData.block}
                onChange={(e) => setFormData({ ...formData, block: Number(e.target.value) })}
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Topic * {errors.topic && <span className="text-red-600 text-xs">({errors.topic})</span>}
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., Cardiology, Biochemistry"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Difficulty Level
            </label>
            <div className="flex gap-4">
              {['easy', 'medium', 'hard'].map(level => (
                <label key={level} className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="difficulty"
                    value={level}
                    checked={formData.difficulty === level}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                    className="mr-2 h-4 w-4 text-amber-800"
                  />
                  <span className="text-sm text-gray-700 capitalize">{level}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Question Stem */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Question Stem * {errors.stem && <span className="text-red-600 text-xs">({errors.stem})</span>}
            </label>
            <textarea
              value={formData.stem}
              onChange={(e) => setFormData({ ...formData, stem: e.target.value })}
              rows={8}
              placeholder="Enter the complete question stem with all clinical details..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">Characters: {formData.stem.length}</p>
          </div>

          {/* Answer Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Answer Options * (A, B, C, D)
            </label>
            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700">
                      {String.fromCharCode(65 + index)}
                    </div>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  {errors[`option${index}`] && (
                    <p className="text-red-600 text-xs mt-1 ml-11">{errors[`option${index}`]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Correct Answer */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Correct Answer * {errors.correctAnswer && <span className="text-red-600 text-xs">({errors.correctAnswer})</span>}
            </label>
            <div className="flex gap-4">
              {formData.options.map((option, index) => (
                <label key={index} className="flex items-center cursor-pointer p-3 border-2 border-gray-200 rounded-lg hover:border-amber-300">
                  <input
                    type="radio"
                    name="correctAnswer"
                    value={option}
                    checked={formData.correctAnswer === option}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    className="mr-2 h-4 w-4 text-amber-800"
                  />
                  <span className="font-bold">{String.fromCharCode(65 + index)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Explanation * {errors.explanation && <span className="text-red-600 text-xs">({errors.explanation})</span>}
            </label>
            <textarea
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              rows={6}
              placeholder="Provide a detailed explanation of why the correct answer is right and why the others are wrong..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
            />
            <p className="text-xs text-gray-500 mt-1">Characters: {formData.explanation.length}</p>
          </div>

          {/* Optional: Image and Video */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Image Path (Optional)
              </label>
              <input
                type="text"
                value={formData.imagePath}
                onChange={(e) => setFormData({ ...formData, imagePath: e.target.value })}
                placeholder="/images/ecg_wpw.png"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Video URL (Optional)
              </label>
              <input
                type="text"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="https://example.com/video"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <Link href="/admin/questions">
              <button
                type="button"
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-amber-800 text-white rounded-lg font-semibold hover:bg-amber-900 transition-colors disabled:bg-gray-400"
            >
              {saving ? 'Updating...' : 'Update Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}