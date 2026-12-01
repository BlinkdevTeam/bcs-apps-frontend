import React from "react";
import {
  PriorityBadge, CandidateAvatar,
} from "../../../data/compDataLight";

export default function RecruitmentOverview({ jobs, applicants, interviews }) {
  const openJobs     = jobs.filter(j=>j.status==="Open").length;
  const totalApps    = applicants.length;
  const hired        = applicants.filter(a=>a.status==="Hired").length;
  const scheduled    = interviews.filter(i=>i.status==="Scheduled").length;
  const pendingOffer = applicants.filter(a=>{
    const job = jobs.find(j=>j.id===a.jobId);
    return a.status==="Active" && job?.stages.find(s=>s.id===a.stageId)?.label==="Offer";
  }).length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        {[
          ["Open Roles",       openJobs,     "#2f7d57"],
          ["Total Applicants", totalApps,    "#1c1b18"   ],
          ["Interviews Today", scheduled,    "#3b6ea8"],
          ["Pending Offers",   pendingOffer, "#b7791f"],
          ["Hired This Month", hired,        "#2f7d57"],
        ].map(([l,v,c])=>(
          <div key={l} className="rounded-lg p-5" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
            <p className="text-xs uppercase tracking-widest text-[#77736a] mb-2" style={{fontFamily:"system-ui,sans-serif"}}>{l}</p>
            <p className="text-3xl font-light" style={{fontFamily:"monospace",color:c}}>{v}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Open roles */}
        <div className="rounded-lg p-5" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">Open Roles</h3>
          <div className="space-y-3">
            {jobs.filter(j=>j.status==="Open").map(job=>{
              const count = applicants.filter(a=>a.jobId===job.id).length;
              const pct   = (job.filled/job.headcount)*100;
              return (
                <div key={job.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#1c1b18]" style={{fontFamily:"system-ui,sans-serif"}}>{job.title}</p>
                      <p className="text-xs text-[#77736a]" style={{fontFamily:"system-ui,sans-serif"}}>{job.dept} · {count} applicant{count!==1?"s":""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={job.priority}/>
                      <span className="text-xs" style={{fontFamily:"monospace",color:"#77736a"}}>{job.filled}/{job.headcount}</span>
                    </div>
                  </div>
                  <div className="h-1 rounded-full" style={{backgroundColor:"#e7e4dc"}}>
                    <div className="h-full rounded-full" style={{width:`${pct}%`,backgroundColor:"#2f7d57"}}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming interviews */}
        <div className="rounded-lg p-5" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">Upcoming Interviews</h3>
          {interviews.filter(i=>i.status==="Scheduled").length===0 ? (
            <p className="text-[#77736a] text-sm text-center py-6" style={{fontFamily:"system-ui,sans-serif"}}>No interviews scheduled</p>
          ) : (
            <div className="space-y-3">
              {interviews.filter(i=>i.status==="Scheduled").map(iv=>{
                const app = applicants.find(a=>a.id===iv.applicantId);
                const job = jobs.find(j=>j.id===iv.jobId);
                return (
                  <div key={iv.id} className="flex items-center justify-between py-2" style={{borderBottom:"1px solid #ffffff"}}>
                    <div className="flex items-center gap-3">
                      {app && <CandidateAvatar name={app.name} size={28}/>}
                      <div>
                        <p className="text-sm text-[#1c1b18]" style={{fontFamily:"system-ui,sans-serif"}}>{app?.name}</p>
                        <p className="text-xs text-[#77736a]" style={{fontFamily:"system-ui,sans-serif"}}>{iv.type} · {job?.title}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#5f5b52]" style={{fontFamily:"monospace"}}>{iv.date}</p>
                      <p className="text-xs text-[#77736a]" style={{fontFamily:"monospace"}}>{iv.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pipeline funnel across all jobs */}
      <div className="rounded-lg p-5" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
        <h3 className="text-sm font-normal text-[#1c1b18] mb-4">Applicant Pipeline · All Roles</h3>
        <div className="flex items-end gap-2">
          {["Applied","Screening","Interview","Assessment","Offer","Hired"].map((stage,i,arr)=>{
            const count = applicants.filter(a=>{
              const job=jobs.find(j=>j.id===a.jobId);
              const s=job?.stages.find(s=>s.id===a.stageId);
              return s?.label===stage || (stage==="Applied"&&s?.label==="Applied");
            }).length + (i===0?applicants.filter(a=>{const job=jobs.find(j=>j.id===a.jobId);const s=job?.stages.find(s=>s.id===a.stageId);return !["Screening","Interview","Assessment","Offer","Hired"].includes(s?.label)&&s?.label!=="Applied";}).length:0);
            const maxCount = applicants.length || 1;
            const h = Math.max(24, (count/maxCount)*120);
            return (
              <div key={stage} className="flex-1 flex flex-col items-center gap-2">
                <p className="text-xs font-medium" style={{fontFamily:"monospace",color:"#2f7d57"}}>{count}</p>
                <div className="w-full rounded-t" style={{height:h,backgroundColor:"#e7e4dc",position:"relative"}}>
                  <div className="absolute bottom-0 left-0 right-0 rounded-t transition-all"
                    style={{height:"100%",backgroundColor:`rgba(90,160,240,${0.9-(i*0.12)})`}}/>
                </div>
                <p className="text-xs text-[#77736a] text-center" style={{fontFamily:"system-ui,sans-serif",fontSize:9}}>{stage}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}