import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DOCUMENT_TYPES } from '../../data/initialData';
import { 
  Settings, 
  Calendar, 
  FileText, 
  RotateCcw, 
  Save, 
  Check, 
  Layers, 
  ShieldCheck, 
  Clock,
  AlertTriangle
} from 'lucide-react';

export const SystemSettingsView: React.FC = () => {
  const { resetAllDataToDefault, showToast } = useApp();

  const [academicYear, setAcademicYear] = useState('2569');
  const [semester, setSemester] = useState('1');
  const [startDate, setStartDate] = useState('2569-04-01');
  const [endDate, setEndDate] = useState('2569-09-16');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('บันทึกการตั้งค่าระบบวิชาการเรียบร้อยแล้ว', 'success');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <span className="w-2.5 h-7 bg-red-700 rounded-full inline-block"></span>
            ตั้งค่าระบบส่งงานวิชาการ
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            กำหนดปีการศึกษา ภาคเรียน และช่วงเวลากำหนดส่งเอกสาร
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-red-700" />
            กำหนดรอบภาคเรียนและช่วงเวลารับส่ง
          </h3>
        </div>

        <form onSubmit={handleSaveSettings} className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-700">ปีการศึกษา (พ.ศ.)</label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-red-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">ภาคเรียนที่</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-red-600"
              >
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
                <option value="summer">ภาคเรียนฤดูร้อน</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <label className="font-semibold text-gray-700">วันเปิดรับส่งงาน</label>
              <input
                type="text"
                value="1 เม.ย. 2569 00:00 น."
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-600"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">วันปิดรับส่งงาน (Deadline)</label>
              <input
                type="text"
                value="16 ก.ย. 2569 23:59 น."
                disabled
                className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-600"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white rounded-xl font-semibold text-xs shadow-sm flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> บันทึกการตั้งค่า
            </button>
          </div>
        </form>
      </div>

      {/* Danger Zone: Reset Sample Data */}
      <div className="bg-white rounded-2xl border border-rose-200 shadow-2xs p-6 space-y-3">
        <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          รีเซ็ตข้อมูลระบบเป็นค่าเริ่มต้น (Reset Demo Data)
        </div>
        <p className="text-xs text-gray-600">
          หากต้องการล้างข้อมูลที่ได้ทดลองเพิ่ม/แก้ไข และโหลดชุดข้อมูลจำลองเริ่มต้นใหม่ของ รร.เตรียมอุดมศึกษาสุวรรณภูมิ
        </p>
        <button
          onClick={resetAllDataToDefault}
          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-semibold text-xs transition-colors flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> คืนค่าข้อมูลเริ่มต้น
        </button>
      </div>
    </div>
  );
};
