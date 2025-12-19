'use client';

import { useState } from 'react';

export default function AdminQuestionUpload() {
  const [uploadMethod, setUploadMethod] = useState<'csv' | 'manual'>('csv');
  const [csvContent, setCsvContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{type: 'success' | 'error' | null, message: string}>({type: null, message: ''});
  
  // Manual entry form state
  const [manualForm, setManualForm] = useState({
    course: 'step1',
    subject: '',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    optionE: '',
    correctAnswer: 'A',
    explanation: '',
    difficulty: 'medium',
    isHighYield: false,
    tags: ''
  });

  const courses = [
    { slug: 'step1', name: 'USMLE Step 1' },
    { slug: 'step2ck', name: 'USMLE Step 2 CK' },
    { slug: 'step3', name: 'USMLE Step 3' }
  ];

  const subjects = {
    step1: ['Anatomy', 'Biochemistry', 'Physiology', 'Pathology', 'Pharmacology', 'Microbiology', 'Immunology', 'Behavioral Science'],
    step2ck: ['Internal Medicine', 'Surgery', 'Pediatrics', 'Obstetrics & Gynecology', 'Psychiatry', 'Emergency Medicine', 'Family Medicine', 'Preventive Medicine'],
    step3: ['Ambulatory Medicine', 'Hospital-Based Medicine', 'Emergency Medicine', 'Critical Care', 'Chronic Disease Management']
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvContent(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (csv: string) => {
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const questions = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const question: any = {};
      
      headers.forEach((header, index) => {
        question[header] = values[index];
      });
      
      questions.push(question);
    }

    return questions;
  };

  const handleCSVUpload = async () => {
    setIsUploading(true);
    setUploadStatus({type: null, message: ''});

    try {
      const questions = parseCSV(csvContent);
      
      // TODO: Replace with actual Supabase API call
      // Example structure:
      /*
      const { createClient } = require('@supabase/supabase-js');
      const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      
      for (const q of questions) {
        const { data: course } = await supabase
          .from('courses')
          .select('id')
          .eq('slug', q.course_slug)
          .single();
          
        const { data: subject } = await supabase
          .from('subjects')
          .select('id')
          .eq('slug', q.subject_slug)
          .eq('course_id', course.id)
          .single();
          
        await supabase.from('questions').insert({
          course_id: course.id,
          subject_id: subject.id,
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          option_e: q.option_e || null,
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          difficulty: q.difficulty,
          is_high_yield: q.is_high_yield === 'true',
          tags: q.tags ? q.tags.split('|') : []
        });
      }
      */

      // Simulated success
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${questions.length} questions!`
      });
      setCsvContent('');
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setUploadStatus({type: null, message: ''});

    try {
      // TODO: Replace with actual Supabase API call
      // Similar to CSV upload but for single question
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUploadStatus({
        type: 'success',
        message: 'Question added successfully!'
      });
      
      // Reset form
      setManualForm({
        course: 'step1',
        subject: '',
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        optionE: '',
        correctAnswer: 'A',
        explanation: '',
        difficulty: 'medium',
        isHighYield: false,
        tags: ''
      });
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: `Failed to add question: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight uppercase">Question Upload</h1>
          <p className="text-lg text-gray-600">Add questions to your question bank via CSV upload or manual entry</p>
        </div>

        {/* Upload Method Selector */}
        <div className="bg-white border-2 border-gray-900 p-2 mb-8 inline-flex">
          <button
            onClick={() => setUploadMethod('csv')}
            className={`px-8 py-3 text-sm uppercase tracking-widest font-semibold transition-all ${
              uploadMethod === 'csv'
                ? 'bg-gray-900 text-white'
                : 'bg-transparent text-gray-900 hover:bg-gray-100'
            }`}
          >
            CSV Upload
          </button>
          <button
            onClick={() => setUploadMethod('manual')}
            className={`px-8 py-3 text-sm uppercase tracking-widest font-semibold transition-all ${
              uploadMethod === 'manual'
                ? 'bg-gray-900 text-white'
                : 'bg-transparent text-gray-900 hover:bg-gray-100'
            }`}
          >
            Manual Entry
          </button>
        </div>

        {/* Status Messages */}
        {uploadStatus.type && (
          <div className={`p-6 mb-8 border-2 ${
            uploadStatus.type === 'success' 
              ? 'bg-green-50 border-green-600 text-green-900' 
              : 'bg-red-50 border-red-600 text-red-900'
          }`}>
            <p className="font-semibold uppercase tracking-wider text-sm">{uploadStatus.message}</p>
          </div>
        )}

        {/* CSV Upload Section */}
        {uploadMethod === 'csv' && (
          <div className="bg-white border-2 border-gray-900 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase tracking-tight">CSV Format Requirements</h2>
            
            <div className="bg-gray-50 border-2 border-gray-300 p-6 mb-6 font-mono text-sm overflow-x-auto">
              <pre className="whitespace-pre">
{`course_slug,subject_slug,question_text,option_a,option_b,option_c,option_d,option_e,correct_answer,explanation,difficulty,is_high_yield,tags
step1,cardiology,"A 55-year-old man presents...",Atherosclerosis,Vasospasm,Embolism,Dissection,,A,"Explanation here...",medium,true,cardiology|acute-mi|ecg`}
              </pre>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-900 mb-3">
                Upload CSV File
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-900 border-2 border-gray-900 p-3 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-900 mb-3">
                Or Paste CSV Content
              </label>
              <textarea
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                rows={12}
                placeholder="Paste your CSV content here..."
                className="w-full border-2 border-gray-900 p-4 font-mono text-sm focus:outline-none focus:border-amber-600"
              />
            </div>

            <button
              onClick={handleCSVUpload}
              disabled={!csvContent || isUploading}
              className="w-full py-4 bg-gray-900 text-white text-sm uppercase tracking-widest font-bold hover:bg-amber-600 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isUploading ? 'Uploading...' : 'Upload Questions'}
            </button>
          </div>
        )}

        {/* Manual Entry Section */}
        {uploadMethod === 'manual' && (
          <form onSubmit={handleManualSubmit} className="bg-white border-2 border-gray-900 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 uppercase tracking-tight">Add Single Question</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Course Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                  Course
                </label>
                <select
                  value={manualForm.course}
                  onChange={(e) => setManualForm({...manualForm, course: e.target.value, subject: ''})}
                  className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                  required
                >
                  {courses.map(c => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Subject Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                  Subject
                </label>
                <select
                  value={manualForm.subject}
                  onChange={(e) => setManualForm({...manualForm, subject: e.target.value})}
                  className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects[manualForm.course as keyof typeof subjects]?.map(s => (
                    <option key={s} value={s.toLowerCase().replace(/\s+/g, '-')}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Question Text */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                Question Text
              </label>
              <textarea
                value={manualForm.questionText}
                onChange={(e) => setManualForm({...manualForm, questionText: e.target.value})}
                rows={4}
                className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                required
              />
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {['A', 'B', 'C', 'D', 'E'].map((option) => (
                <div key={option}>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                    Option {option} {option === 'E' && '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={manualForm[`option${option}` as keyof typeof manualForm] as string}
                    onChange={(e) => setManualForm({...manualForm, [`option${option}`]: e.target.value})}
                    className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                    required={option !== 'E'}
                  />
                </div>
              ))}
            </div>

            {/* Correct Answer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                  Correct Answer
                </label>
                <select
                  value={manualForm.correctAnswer}
                  onChange={(e) => setManualForm({...manualForm, correctAnswer: e.target.value})}
                  className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                  required
                >
                  {['A', 'B', 'C', 'D', 'E'].map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                  Difficulty
                </label>
                <select
                  value={manualForm.difficulty}
                  onChange={(e) => setManualForm({...manualForm, difficulty: e.target.value})}
                  className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                  required
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                  High Yield
                </label>
                <div className="flex items-center h-full">
                  <input
                    type="checkbox"
                    checked={manualForm.isHighYield}
                    onChange={(e) => setManualForm({...manualForm, isHighYield: e.target.checked})}
                    className="w-6 h-6 border-2 border-gray-900"
                  />
                  <span className="ml-3 text-sm">Mark as high-yield</span>
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                Explanation
              </label>
              <textarea
                value={manualForm.explanation}
                onChange={(e) => setManualForm({...manualForm, explanation: e.target.value})}
                rows={4}
                className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
                required
              />
            </div>

            {/* Tags */}
            <div className="mb-8">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-900 mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={manualForm.tags}
                onChange={(e) => setManualForm({...manualForm, tags: e.target.value})}
                placeholder="cardiology, acute-mi, diagnosis"
                className="w-full border-2 border-gray-900 p-3 text-sm focus:outline-none focus:border-amber-600"
              />
            </div>

            <button
              type="submit"
              disabled={isUploading}
              className="w-full py-4 bg-gray-900 text-white text-sm uppercase tracking-widest font-bold hover:bg-amber-600 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isUploading ? 'Adding Question...' : 'Add Question'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}