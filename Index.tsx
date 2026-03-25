import { useState, useCallback, useRef, useMemo } from 'react';
import { CharacterState } from '@/types/app';
import DataView from '../components/DataView';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { LayoutDashboard, FileText, Activity, Database, Video } from 'lucide-react';

// --- 1. المحرك (Hook) ---
export const useDomoAvatar = () => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDataVisible, setIsDataVisible] = useState(true);
  const [importedData, setImportedData] = useState<any>(null);

  const toggleDataView = useCallback(() => setIsDataVisible(prev => !prev), []);

  return {
    videoUrl, isGenerating, error, isDataVisible, toggleDataView, importedData, setImportedData
  };
};

// --- 2. الصفحة الأساسية (Dashboard) ---
const Index = () => {
  const { 
    videoUrl, isGenerating, error, isDataVisible, toggleDataView, importedData 
  } = useDomoAvatar();

  // حساب الإحصائيات (KPIs) بناءً على البيانات المستوردة
  const stats = useMemo(() => {
    if (!importedData) return { rows: 0, cols: 0, name: 'No File' };
    return {
      rows: importedData.rows?.length || 0,
      cols: importedData.headers?.length || 0,
      name: importedData.name || 'Untitled Dataset'
    };
  }, [importedData]);

  return (
    <div className="min-h-screen bg-[#f1f5f9] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <LayoutDashboard className="text-indigo-600" size={28} />
              Data Analytics Dashboard
            </h1>
            <p className="text-slate-500 text-sm mt-1">Manage your datasets and AI avatar generations</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={toggleDataView}
              className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all font-medium flex items-center gap-2 shadow-sm"
            >
              {isDataVisible ? "Hide Analytics" : "Show Analytics"}
            </button>
          </div>
        </div>

        {isDataVisible && (
          <>
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600"><Database size={24} /></div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Entries</p>
                  <h3 className="text-2xl font-bold text-slate-800">{stats.rows}</h3>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600"><Activity size={24} /></div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Data Fields</p>
                  <h3 className="text-2xl font-bold text-slate-800">{stats.cols}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="p-3 bg-amber-50 rounded-xl text-amber-600"><FileText size={24} /></div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Source File</p>
                  <h3 className="text-lg font-bold text-slate-800 truncate max-w-[180px]">{stats.name}</h3>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Distribution Chart */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
                  Distribution Analysis
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={importedData?.rows?.slice(0, 8) || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" fontSize={11} axisLine={false} tickLine={false} />
                      <YAxis fontSize={11} axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Area Chart (Trends) */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                  Trend Overview
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={importedData?.rows?.slice(0, 10) || []}>
                      <defs>
                        <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" hide />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10b981" 
                        strokeWidth={3} 
                        fillOpacity={1} 
                        fill="url(#colorTrend)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Video Preview Card */}
            {videoUrl && (
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 self-start">
                  <Video className="text-rose-500" /> DomoAI Generation
                </h3>
                <div className="relative group w-full max-w-3xl">
                  <video 
                    src={videoUrl} 
                    controls 
                    className="rounded-2xl shadow-2xl w-full border-8 border-slate-50 transition-transform group-hover:scale-[1.01] duration-300" 
                  />
                </div>
              </div>
            )}

            {/* Table Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800">Raw Data Explorer</h3>
                <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2.5 py-1 rounded-full uppercase">
                  Table View
                </span>
              </div>
              <div className="p-0">
                {importedData ? (
                  <DataView fileData={importedData} />
                ) : (
                  <div className="py-24 text-center">
                    <Database className="mx-auto text-slate-200 mb-4" size={60} />
                    <p className="text-slate-400 italic">No data available to display.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Index;