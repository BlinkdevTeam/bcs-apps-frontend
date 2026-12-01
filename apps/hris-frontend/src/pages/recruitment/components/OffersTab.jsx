import { useState, useMemo} from "react";
import {
  CandidateAvatar, Stars, StatusBadge, INTERVIEW_TYPES, IC, IS
} from "../../../data/compDataLight";

export default function OffersTab({ offers, jobs, applicants }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        {[["Total Offers",offers.length,"#1c1b18"],["Accepted",offers.filter(o=>o.status==="Accepted").length,"#2f7d57"],["Pending",offers.filter(o=>o.status==="Draft"||o.status==="Sent").length,"#b7791f"],["Declined",offers.filter(o=>o.status==="Declined").length,"#c0453a"]].map(([l,v,c])=>(
          <div key={l} className="rounded-lg p-4" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
            <p className="text-xs uppercase tracking-widest mb-2 text-[#77736a]" style={{fontFamily:"system-ui,sans-serif"}}>{l}</p>
            <p className="text-2xl font-light" style={{fontFamily:"monospace",color:c}}>{v}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {offers.map(offer=>{
          const app=applicants.find(a=>a.id===offer.applicantId);
          const job=jobs.find(j=>j.id===offer.jobId);
          return (
            <div key={offer.id} className="rounded-lg p-5" style={{backgroundColor:"#ffffff",border:`1px solid ${offer.status==="Accepted"?"#cfe6d8":offer.status==="Declined"?"#f1c9c4":"#e7e4dc"}`}}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {app&&<CandidateAvatar name={app.name} size={40}/>}
                  <div>
                    <p className="text-[#1c1b18] text-base" style={{fontFamily:"system-ui,sans-serif"}}>{app?.name}</p>
                    <p className="text-[#77736a] text-xs" style={{fontFamily:"system-ui,sans-serif"}}>{job?.title} · {job?.dept}</p>
                  </div>
                </div>
                <StatusBadge status={offer.status}/>
              </div>
              <div className="grid grid-cols-4 gap-4 mb-4">
                {[["Offered Salary",offer.salary,"#2f7d57"],["Start Date",offer.startDate,"#1c1b18"],["Sent On",offer.sentOn||"Not sent yet","#5f5b52"],["Expires",offer.expiresOn,"#b7791f"]].map(([l,v,c])=>(
                  <div key={l} className="rounded p-3" style={{backgroundColor:"#ffffff",border:"1px solid #f1efe9"}}>
                    <p className="text-xs text-[#77736a] mb-1" style={{fontFamily:"system-ui,sans-serif"}}>{l}</p>
                    <p className="text-sm font-medium" style={{fontFamily:"monospace",color:c}}>{v}</p>
                  </div>
                ))}
              </div>
              {offer.notes&&<p className="text-xs text-[#77736a]" style={{fontFamily:"system-ui,sans-serif"}}>📝 {offer.notes}</p>}
              {offer.status==="Draft"&&(
                <div className="flex gap-2 mt-4">
                  <button className="px-4 py-2 rounded text-xs hover:opacity-80" style={{fontFamily:"system-ui,sans-serif",backgroundColor:"#eaf4ee",color:"#2f7d57",border:"1px solid #cfe6d8"}}>Send Offer Letter</button>
                  <button className="px-4 py-2 rounded text-xs hover:opacity-80" style={{fontFamily:"system-ui,sans-serif",backgroundColor:"#ffffff",color:"#5f5b52",border:"1px solid #dcd8cd"}}>Edit Offer</button>
                </div>
              )}
            </div>
          );
        })}
        {offers.length===0&&(
          <div className="text-center py-16">
            <p className="text-[#77736a] text-sm" style={{fontFamily:"system-ui,sans-serif"}}>No offers created yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}