import React, { useState } from 'react';

const InquiriesTab = React.memo(({ inquiries, onStatusToggle, onSaveNotes, onDelete }) => {
  const [activeNotesInquiryId, setActiveNotesInquiryId] = useState(null);
  const [notesText, setNotesText] = useState('');

  const handleNotesEditStart = (inquiry) => {
    setActiveNotesInquiryId(inquiry._id);
    setNotesText(inquiry.adminNotes || '');
  };

  const handleNotesSaveSubmit = (e, inquiryId) => {
    e.preventDefault();
    onSaveNotes(inquiryId, notesText);
    setActiveNotesInquiryId(null);
  };

  return (
    <div className="space-y-4 animate-fade-in text-left">
      <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-2">Corporate Inquiries Log ({inquiries.length} leads)</h2>
      
      {inquiries.length === 0 ? (
        <p className="text-slate-400 text-center py-12 bg-white rounded-3xl border border-slate-150 font-semibold text-xs">No inquiries submitted yet.</p>
      ) : (
        <div className="space-y-4">
          {inquiries.map(item => (
            <div key={item._id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
              
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-extrabold text-sm text-slate-900">{item.name}</span>
                    <span className="text-[9px] font-black text-blue-650 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-wider">
                      {item.company || 'Private Customer'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider ${
                      item.status === 'read' 
                        ? 'bg-slate-100 text-slate-500 border-slate-200' 
                        : 'bg-emerald-50 text-emerald-700 border-emerald-150 animate-pulse'
                    }`}>
                      {item.status || 'unread'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">
                    Email: {item.email} | Fleet Requirement: {item.fleetSize || 'Not specified'} | Date: {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onStatusToggle(item._id, item.status === 'read' ? 'unread' : 'read')}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-[10px] font-black uppercase text-slate-700 cursor-pointer"
                  >
                    Mark {item.status === 'read' ? 'Unread' : 'Read'}
                  </button>
                  <button onClick={() => handleNotesEditStart(item)} className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-slate-705 cursor-pointer">
                    <span className="material-symbols-outlined text-sm font-bold">edit_note</span>
                  </button>
                  <button onClick={() => onDelete(item._id)} className="p-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl text-red-655 cursor-pointer">
                    <span className="material-symbols-outlined text-sm font-bold">delete</span>
                  </button>
                </div>
              </div>

              {item.message && (
                <div className="p-4 bg-slate-50 border border-slate-150/45 rounded-2xl">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Inquiry Message:</span>
                  <p className="text-xs text-slate-700 font-semibold leading-relaxed mt-1.5">{item.message}</p>
                </div>
              )}

              {/* Follow-up notes */}
              {activeNotesInquiryId === item._id ? (
                <form onSubmit={(e) => handleNotesSaveSubmit(e, item._id)} className="p-4 bg-slate-50/50 border border-slate-150/45 rounded-2xl space-y-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Edit Administration Notes:</span>
                  <textarea 
                    rows="3" 
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900" 
                    placeholder="Enter followup steps, call back status..."
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase cursor-pointer border-none">Save Notes</button>
                    <button type="button" onClick={() => setActiveNotesInquiryId(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-xl text-[10px] font-black uppercase text-slate-705 cursor-pointer">Cancel</button>
                  </div>
                </form>
              ) : (
                item.adminNotes && (
                  <div className="p-4 bg-amber-50/35 border border-amber-100/50 rounded-2xl">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9px] font-black text-amber-800/70 uppercase tracking-widest leading-none">Administration Notes:</span>
                      <button onClick={() => handleNotesEditStart(item)} className="text-[9px] font-black text-blue-650 hover:underline border-none bg-transparent cursor-pointer">Edit</button>
                    </div>
                    <p className="text-xs text-slate-650 font-semibold leading-relaxed">{item.adminNotes}</p>
                  </div>
                )
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default InquiriesTab;
