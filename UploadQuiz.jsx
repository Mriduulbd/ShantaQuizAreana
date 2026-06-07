import { useState, useRef } from 'react';
import { Upload, Download, CheckCircle, AlertCircle, FileText, Clock, Save } from 'lucide-react';
import useStore from '../../store/useStore';
import { Button, Select, Input, Card, Badge } from '../shared/UI';
import { SAMPLE_TEMPLATE_CSV, parseQuizTemplate, CATEGORY_OPTIONS } from '../../utils/helpers';
import { clsx } from 'clsx';
import Papa from 'papaparse';

export default function UploadQuiz() {
  const { courses, addCourse, addTest, addQuestion, updateTest } = useStore();
  const [step, setStep] = useState(1); // 1=select course/test, 2=upload, 3=preview
  const [parsed, setParsed] = useState([]);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('new');
  const [selectedTest, setSelectedTest] = useState('new');
  const [courseName, setCourseName] = useState('');
  const [courseCategory, setCourseCategory] = useState('course');
  const [testTitle, setTestTitle] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [saved, setSaved] = useState(false);
  const fileRef = useRef();

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_TEMPLATE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quiz_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = (file) => {
    if (!file) return;
    setError('');
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['csv'].includes(ext)) { setError('Please upload a CSV file. Use the template provided.'); return; }
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const questions = parseQuizTemplate(result.data);
        if (!questions.length) { setError('No valid questions found. Check the template format.'); return; }
        setParsed(questions);
        setStep(3);
      },
      error: () => setError('Failed to parse file. Please use the provided template.'),
    });
  };

  const handleSave = () => {
    let courseId = selectedCourse;
    if (selectedCourse === 'new') {
      if (!courseName.trim()) return;
      courseId = addCourse({ title: courseName, category: courseCategory, description: '' });
    }

    let testId;
    if (selectedTest === 'new') {
      if (!testTitle.trim()) return;
      testId = addTest(courseId, { title: testTitle, timeLimit: timeLimit ? parseInt(timeLimit) : null });
    } else {
      testId = selectedTest;
    }

    parsed.forEach((q) => addQuestion(courseId, testId, q));

    if (timeLimit && selectedTest !== 'new') {
      updateTest(courseId, testId, { timeLimit: parseInt(timeLimit) });
    }

    setSaved(true);
  };

  const courseForDrop = courses.find((c) => c.id === selectedCourse);
  const testsForDrop = courseForDrop ? courseForDrop.tests : [];

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-navy-900">Upload Quiz from File</h2>
        <Button size="sm" variant="outline" onClick={downloadTemplate}>
          <Download className="w-4 h-4" /> Download Template
        </Button>
      </div>

      {/* Step 1: Target */}
      <Card className="p-5">
        <h3 className="font-display font-semibold text-navy-800 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-bold">1</span>
          Select or Create Course & Test
        </h3>
        <div className="space-y-3">
          <Select label="Course" value={selectedCourse} onChange={(e) => { setSelectedCourse(e.target.value); setSelectedTest('new'); }}>
            <option value="new">+ Create New Course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>

          {selectedCourse === 'new' && (
            <div className="grid grid-cols-2 gap-3">
              <Input label="Course Name *" value={courseName} onChange={(e) => setCourseName(e.target.value)} placeholder="e.g. Product Training" />
              <Select label="Category" value={courseCategory} onChange={(e) => setCourseCategory(e.target.value)}>
                {CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>
          )}

          <Select label="Learning Test" value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)}>
            <option value="new">+ Create New Test</option>
            {testsForDrop.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </Select>

          {selectedTest === 'new' && (
            <Input label="Test Title *" value={testTitle} onChange={(e) => setTestTitle(e.target.value)} placeholder="e.g. Module 1 Assessment" />
          )}

          <div>
            <Input
              label="Time Limit (minutes)"
              type="number"
              min="1"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              placeholder="Optional — leave blank for no limit"
              icon={Clock}
            />
          </div>
        </div>
      </Card>

      {/* Step 2: Upload */}
      <Card className="p-5">
        <h3 className="font-display font-semibold text-navy-800 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-bold">2</span>
          Upload Quiz CSV
        </h3>
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          className="border-2 border-dashed border-navy-200 rounded-xl p-10 text-center cursor-pointer hover:border-brand-300 hover:bg-brand-50/40 transition-all group"
        >
          <Upload className="w-10 h-10 text-navy-300 group-hover:text-brand-400 mx-auto mb-3 transition-colors" />
          <p className="font-display font-semibold text-navy-600 mb-1">Drop your CSV here</p>
          <p className="text-xs text-navy-400">or click to browse · CSV format only</p>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
        </div>
        {error && (
          <div className="mt-3 flex items-center gap-2 text-red-600 text-sm bg-red-50 px-4 py-2.5 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}
      </Card>

      {/* Step 3: Preview */}
      {parsed.length > 0 && (
        <Card className="p-5">
          <h3 className="font-display font-semibold text-navy-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-bold">3</span>
            Preview ({parsed.length} questions)
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {parsed.map((q, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-navy-50 rounded-xl text-sm">
                <span className="w-6 h-6 rounded-md bg-navy-200 text-navy-600 text-xs flex items-center justify-center font-bold shrink-0 font-mono">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-navy-800 font-medium truncate">{q.question}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={q.type === 'mcq' ? 'brand' : 'navy'}>{q.type === 'mcq' ? 'MCQ' : 'True/False'}</Badge>
                    <span className="text-xs text-navy-400">Correct: {q.correctAnswer} · {q.points} pt(s)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {saved ? (
            <div className="mt-4 flex items-center gap-2 text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">Quiz saved successfully! Go to Courses to manage and publish it.</span>
            </div>
          ) : (
            <Button className="mt-4 w-full" size="lg" onClick={handleSave}>
              <Save className="w-4 h-4" /> Save Quiz ({parsed.length} questions)
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
