import { useState } from 'react';

const gradePoints = {
  'A+': 4.0, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D+': 1.3, 'D': 1.0, 'F': 0.0,
};

function App() {
  const [currentGPA, setCurrentGPA] = useState(0);
  const [currentCredits, setCurrentCredits] = useState(0);
  const [semesters, setSemesters] = useState([]);

  const addSemester = () => {
    const newSemester = {
      id: Date.now().toString(),
      name: `Semester ${semesters.length + 1}`,
      courses: [],
    };
    setSemesters([...semesters, newSemester]);
  };

  const addCourse = (semesterId) => {
    setSemesters(prev =>
      prev.map(sem =>
        sem.id === semesterId
          ? {
              ...sem,
              courses: [...sem.courses, { id: Date.now().toString(), name: '', credits: 3, grade: 'A' }],
            }
          : sem
      )
    );
  };

  const updateCourse = (semesterId, courseId, field, value) => {
    setSemesters(prev =>
      prev.map(sem =>
        sem.id === semesterId
          ? {
              ...sem,
              courses: sem.courses.map(course =>
                course.id === courseId ? { ...course, [field]: value } : course
              ),
            }
          : sem
      )
    );
  };

  const deleteCourse = (semesterId, courseId) => {
    setSemesters(prev =>
      prev.map(sem =>
        sem.id === semesterId
          ? { ...sem, courses: sem.courses.filter(c => c.id !== courseId) }
          : sem
      )
    );
  };

  const calculateSemesterGPA = (courses) => {
    if (courses.length === 0) return 0;
    let totalPoints = 0;
    let totalCreds = 0;

    courses.forEach(course => {
      const points = gradePoints[course.grade] || 0;
      totalPoints += points * course.credits;
      totalCreds += course.credits;
    });

    return totalCreds === 0 ? 0 : Number((totalPoints / totalCreds).toFixed(2));
  };

  const calculateCumulativeGPA = () => {
    let totalQualityPoints = currentGPA * currentCredits;
    let totalCreds = currentCredits;

    semesters.forEach(sem => {
      const semGPA = calculateSemesterGPA(sem.courses);
      const semCredits = sem.courses.reduce((sum, c) => sum + c.credits, 0);
      totalQualityPoints += semGPA * semCredits;
      totalCreds += semCredits;
    });

    return totalCreds === 0 ? 0 : Number((totalQualityPoints / totalCreds).toFixed(2));
  };

  const cumulativeGPA = calculateCumulativeGPA();
  const totalFutureCredits = semesters.reduce((sum, s) => 
    sum + s.courses.reduce((csum, c) => csum + c.credits, 0), 0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-12 text-gray-800 tracking-tight">
          🎓 GPA Predictor
        </h1>

        {/* Current Status */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8 mb-10">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-4">
            Current Status
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Current GPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                value={currentGPA}
                onChange={(e) => setCurrentGPA(parseFloat(e.target.value) || 0)}
                className="w-full px-6 py-5 text-3xl font-semibold border-2 border-gray-300 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Credits Earned</label>
              <input
                type="number"
                value={currentCredits}
                onChange={(e) => setCurrentCredits(parseInt(e.target.value) || 0)}
                className="w-full px-6 py-5 text-3xl font-semibold border-2 border-gray-300 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Future Semesters */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-semibold text-gray-800">Future Semesters</h2>
          <button
            onClick={addSemester}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-medium flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95"
          >
            + Add New Semester
          </button>
        </div>

        {semesters.map((semester) => {
          const semGPA = calculateSemesterGPA(semester.courses);
          const semCredits = semester.courses.reduce((sum, c) => sum + c.credits, 0);

          return (
            <div key={semester.id} className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8 mb-8">
              <div className="flex justify-between items-center border-b border-gray-200 pb-6 mb-6">
                <input
                  type="text"
                  value={semester.name}
                  onChange={(e) => setSemesters(prev => prev.map(s => s.id === semester.id ? { ...s, name: e.target.value } : s))}
                  className="text-2xl font-semibold bg-transparent border-b-2 border-gray-300 focus:border-blue-500 focus:outline-none px-1 w-80"
                />
                <div className="text-right">
                  <p className="text-lg">Semester GPA: <span className="text-4xl font-bold text-blue-600">{semGPA}</span></p>
                  <p className="text-gray-500">Total Credits: <span className="font-medium">{semCredits}</span></p>
                </div>
              </div>

              {/* Courses */}
              {semester.courses.map(course => (
                <div key={course.id} className="grid grid-cols-12 gap-4 mb-5 p-4 border border-gray-100 rounded-2xl hover:border-blue-200 transition-colors">
                  <div className="col-span-5">
                    <input
                      type="text"
                      placeholder="Course Name / Code"
                      value={course.name}
                      onChange={(e) => updateCourse(semester.id, course.id, 'name', e.target.value)}
                      className="w-full px-5 py-4 border border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Credits"
                      value={course.credits}
                      onChange={(e) => updateCourse(semester.id, course.id, 'credits', parseInt(e.target.value) || 0)}
                      className="w-full px-5 py-4 border border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none text-center text-lg"
                    />
                  </div>
                  <div className="col-span-3">
                    <select
                      value={course.grade}
                      onChange={(e) => updateCourse(semester.id, course.id, 'grade', e.target.value)}
                      className="w-full px-5 py-4 border border-gray-300 rounded-2xl focus:border-blue-500 focus:outline-none text-lg"
                    >
                      {Object.keys(gradePoints).map(grade => (
                        <option key={grade} value={grade}>{grade}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 flex items-center justify-center">
                    <button
                      onClick={() => deleteCourse(semester.id, course.id)}
                      className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={() => addCourse(semester.id)}
                className="mt-4 text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2 hover:underline"
              >
                + Add Course
              </button>
            </div>
          );
        })}

        {/* Result Box */}
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white rounded-3xl p-12 text-center shadow-2xl border border-white/20">
          <h2 className="text-xl font-medium opacity-90 mb-2">Predicted Cumulative GPA</h2>
          <p className="text-8xl font-bold tracking-tighter mb-4">{cumulativeGPA}</p>
          
          {totalFutureCredits > 0 && (
            <p className="text-blue-100 text-lg">
              After completing <span className="font-bold">{totalFutureCredits}</span> more credits
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;