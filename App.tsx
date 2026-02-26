
import React, { useState, useEffect, useMemo, useRef } from 'react';
import BitCard from './components/BitCard';
import EducationalInfo from './components/EducationalInfo';
import { getGeminiExplanation, getPracticeProblems } from './services/geminiService';
import { BitState, ChatMessage } from './types';

const App: React.FC = () => {
  // 8 bits for a full byte (0-7 indices)
  const [bits, setBits] = useState<number[]>(new Array(8).fill(0));
  const [loading, setLoading] = useState(false);
  const [geminiResponse, setGeminiResponse] = useState<string>("");
  const [practiceProblems, setPracticeProblems] = useState<any[]>([]);
  const [userQuestion, setUserQuestion] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const decimalValue = useMemo(() => {
    return bits.reduce((acc, bit, idx) => acc + bit * Math.pow(2, idx), 0);
  }, [bits]);

  const toggleBit = (index: number) => {
    const newBits = [...bits];
    newBits[index] = newBits[index] === 0 ? 1 : 0;
    setBits(newBits);
  };

  const resetBits = () => setBits(new Array(8).fill(0));

  const handleAskGemini = async () => {
    if (!userQuestion.trim()) return;
    setLoading(true);
    const response = await getGeminiExplanation(userQuestion);
    setGeminiResponse(response);
    setLoading(false);
    setUserQuestion("");
  };

  const loadPractice = async () => {
    setLoading(true);
    const problems = await getPracticeProblems();
    setPracticeProblems(problems);
    setLoading(false);
  };

  useEffect(() => {
    // Initial welcome message from Gemini
    const init = async () => {
      const msg = await getGeminiExplanation("رحب بالطلاب واشرح لهم باختصار ما هي هذه اللوحة التفاعلية للنظام الثنائي.");
      setGeminiResponse(msg);
    };
    init();
  }, []);

  return (
    <div className="min-h-screen pb-20 px-4 pt-10 max-w-6xl mx-auto">
      {/* Header */}
      <header className="text-center mb-12">
        <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
          لوحة النظام العددي الثنائي
        </h1>
        <p className="text-slate-400 text-lg">
          استكشف عالم الأصفار والآحاد وتعلم لغة الحواسيب بطريقة تفاعلية
        </p>
      </header>

      {/* Main Interactive Zone */}
      <section className="bg-slate-900/80 rounded-3xl p-8 border border-slate-800 mb-12 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-right">
            <h2 className="text-2xl font-bold text-white mb-2">محول البتات (Bits)</h2>
            <p className="text-slate-400">انقر على المربعات لتغيير قيمتها</p>
          </div>
          <button 
            onClick={resetBits}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-colors text-sm border border-slate-700"
          >
            إعادة ضبط اللوحة 🔄
          </button>
        </div>

        {/* Bit Cards Container */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-12">
          {bits.map((val, idx) => (
            <BitCard 
              key={idx} 
              index={idx} 
              value={val} 
              weight={Math.pow(2, idx)} 
              onToggle={toggleBit} 
            />
          ))}
        </div>

        {/* Result & Calculation Display */}
        <div className="bg-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center border border-blue-500/30 decimal-glow">
          <div className="text-slate-400 text-sm mb-2 uppercase tracking-widest font-bold">القيمة العشرية الإجمالية</div>
          <div className="text-7xl font-black text-blue-400 mb-4">{decimalValue}</div>
          
          <div className="w-full border-t border-slate-700 pt-6 mt-4">
            <div className="text-center text-slate-500 text-xs mb-4">آلية الحساب الخطوية</div>
            <div className="flex flex-wrap justify-center gap-2 font-mono text-sm">
              {bits.slice().reverse().map((bit, i) => {
                const actualIdx = 7 - i;
                const weight = Math.pow(2, actualIdx);
                if (bit === 0) return null;
                return (
                  <span key={actualIdx} className="bg-slate-700/50 px-3 py-1 rounded-lg border border-slate-600 text-blue-300">
                    ({bit} × {weight})
                  </span>
                );
              }).filter(Boolean).reduce((prev: any, curr: any) => [prev, <span className="text-slate-600" key={`plus-${Math.random()}`}>+</span>, curr] as any, [] as any)}
              {bits.every(b => b === 0) && <span className="text-slate-600">0</span>}
              <span className="text-green-400 mx-2">=</span>
              <span className="text-blue-400 font-bold">{decimalValue}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Educational Content Section */}
      <EducationalInfo />

      {/* AI Assistant & Tutor Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700 h-full flex flex-col">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="text-yellow-400">🤖</span> اسأل المعلم الذكي
            </h3>
            
            <div className="flex-grow overflow-y-auto mb-6 bg-slate-900 rounded-xl p-4 border border-slate-800 max-h-[400px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                  <p>المعلم الذكي يفكر...</p>
                </div>
              ) : (
                <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {geminiResponse}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <input 
                type="text" 
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskGemini()}
                placeholder="اسأل عن أي شيء يخص النظام الثنائي..."
                className="flex-grow bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <button 
                onClick={handleAskGemini}
                disabled={loading || !userQuestion}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg"
              >
                إرسال
              </button>
            </div>
          </div>
        </div>

        {/* Practice Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800/80 rounded-3xl p-6 border border-slate-700 h-full flex flex-col">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="text-purple-400">📝</span> تحديات للتدريب
            </h3>
            
            <div className="flex-grow space-y-4 mb-6">
              {practiceProblems.length > 0 ? (
                practiceProblems.map((p, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-700 p-4 rounded-xl hover:border-purple-500 transition-colors group">
                    <div className="text-sm text-slate-500 mb-1 font-mono">مسألة رقم {i+1}</div>
                    <div className="text-lg font-bold text-white mb-2">حوّل الثنائي: <span className="text-purple-400 font-mono tracking-widest">{p.binary}</span></div>
                    <details className="cursor-pointer">
                      <summary className="text-xs text-purple-400 font-bold group-hover:underline">عرض الحل والشرح</summary>
                      <div className="mt-3 pt-3 border-t border-slate-800 text-sm text-slate-300">
                        النتيجة: <span className="text-green-400 font-bold">{p.decimal}</span>
                        <p className="mt-2 text-xs text-slate-400 italic leading-relaxed">{p.explanation}</p>
                      </div>
                    </details>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <p className="text-slate-500 text-sm mb-4">لا توجد تدريبات محملة حالياً</p>
                  <button 
                    onClick={loadPractice}
                    className="text-xs px-4 py-2 bg-purple-600/20 text-purple-400 border border-purple-500/50 rounded-lg hover:bg-purple-600 hover:text-white transition-all"
                  >
                    توليد تدريبات جديدة ✨
                  </button>
                </div>
              )}
            </div>

            {practiceProblems.length > 0 && (
              <button 
                onClick={loadPractice}
                className="w-full py-3 bg-slate-900 text-slate-400 hover:text-white rounded-xl text-sm font-bold border border-slate-700 transition-all"
              >
                توليد أسئلة أخرى 🔄
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 pt-10 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p>مشروع تعليمي تفاعلي لطلاب علوم الحاسوب © {new Date().getFullYear()}</p>
        <div className="mt-2 flex justify-center gap-4">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> نظام ثنائي</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> نظام عشري</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
