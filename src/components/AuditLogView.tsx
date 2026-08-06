import React from 'react';
import { AuditLog } from '../types';
import { ClipboardList, Shield, CheckCircle2, AlertCircle, Clock, User } from 'lucide-react';

interface AuditLogViewProps {
  auditLogs: AuditLog[];
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ auditLogs }) => {
  return (
    <div id="audit_log_view_container" className="space-y-6 pb-20 md:pb-8">
      
      {/* Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
          PRD Section 57 • System Audit Trail
        </span>
        <h2 className="text-xl font-bold text-[#2D342E] mt-2 flex items-center space-x-2">
          <ClipboardList className="w-5 h-5 text-[#4A5D4E]" />
          <span>R&amp;D Activity &amp; Upload Audit Log</span>
        </h2>
        <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
          Mandatory compliance log tracking user authentication, camera captures, image compression events, and Google Drive sync status.
        </p>
      </div>

      {/* Logs Table / List */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-3">
          <h3 className="text-sm font-bold text-[#2D342E]">System Events ({auditLogs.length} logged)</h3>
          <span className="text-xs font-mono font-bold text-[#4A5D4E]">✓ Audit Service Active</span>
        </div>

        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="bg-[#F9FAF7] border border-[#E1E5DC] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-[#F2F4EF] shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-[#4A5D4E]" />
                </div>
                <div>
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="font-bold text-[#2D342E] font-mono bg-white px-2.5 py-0.5 rounded-lg border border-[#E1E5DC]">
                      {log.action}
                    </span>
                    <span className="text-[#6B756D] font-semibold">• {log.userName} ({log.role.replace('_', ' ')})</span>
                  </div>
                  <p className="text-[#2D342E] mt-1.5 font-mono text-[11px] leading-relaxed">
                    {log.details}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono text-[#6B756D] block font-semibold">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className="text-[10px] font-mono text-[#8FA88B] block">
                  {new Date(log.timestamp).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
