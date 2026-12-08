package com.hrportal.recruitment.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.hrportal.common.records.CollectionDef;
import com.hrportal.common.records.RecordCollections;

/** Declarative collection catalogue (access rules + status workflows) of hr-recruitment-service. */
@Component
public class RecruitmentCollections implements RecordCollections {
    @Override
    public List<CollectionDef> collections() {
        List<CollectionDef> d = new ArrayList<>();
        d.add(CollectionDef.of("recruitment", "requisitions", "Job requisitions", "REQ", "DRAFT", "DRAFT", "PENDING_APPROVAL", "APPROVED", "OPEN", "ON_HOLD", "CLOSED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER").viewAll("MANAGER").selfCreate().ownerEditIn("DRAFT")
                .transition("DRAFT", "PENDING_APPROVAL", "OWNER")
                .transition("PENDING_APPROVAL", "APPROVED", "HR_ADMIN")
                .transition("PENDING_APPROVAL", "REJECTED", "HR_ADMIN")
                .transition("APPROVED", "OPEN")
                .transition("OPEN", "ON_HOLD")
                .transition("ON_HOLD", "OPEN")
                .transition("OPEN", "CLOSED")
                .transition("*", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("recruitment", "openings", "Job openings", "JOB", "OPEN", "OPEN", "ON_HOLD", "CLOSED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER").publicRead()
                .transition("OPEN", "ON_HOLD")
                .transition("ON_HOLD", "OPEN")
                .transition("OPEN", "CLOSED")
                .transition("CLOSED", "OPEN"));
        d.add(CollectionDef.of("recruitment", "candidates", "Candidates", "CAN", "APPLIED", "APPLIED", "SCREENING", "TECHNICAL", "HR_ROUND", "SELECTED", "OFFERED", "OFFER_ACCEPTED", "OFFER_REJECTED", "REJECTED", "HIRED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER").viewAll("MANAGER")
                .transition("APPLIED", "SCREENING")
                .transition("SCREENING", "TECHNICAL")
                .transition("TECHNICAL", "HR_ROUND")
                .transition("HR_ROUND", "SELECTED")
                .transition("SELECTED", "OFFERED")
                .transition("OFFERED", "OFFER_ACCEPTED")
                .transition("OFFERED", "OFFER_REJECTED")
                .transition("OFFER_ACCEPTED", "HIRED")
                .transition("*", "REJECTED")
                .transition("REJECTED", "APPLIED")
                .transition("SCREENING", "APPLIED")
                .transition("TECHNICAL", "SCREENING")
                .transition("HR_ROUND", "TECHNICAL"));
        d.add(CollectionDef.of("recruitment", "interviews", "Interviews", "INT", "SCHEDULED", "SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER")
                .transition("SCHEDULED", "COMPLETED", "ASSIGNEE")
                .transition("SCHEDULED", "CANCELLED")
                .transition("SCHEDULED", "NO_SHOW"));
        d.add(CollectionDef.of("recruitment", "offers", "Offers", "OFR", "DRAFT", "DRAFT", "ISSUED", "ACCEPTED", "REJECTED", "WITHDRAWN").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER")
                .transition("DRAFT", "ISSUED")
                .transition("ISSUED", "ACCEPTED")
                .transition("ISSUED", "REJECTED")
                .transition("ISSUED", "WITHDRAWN")
                .transition("DRAFT", "WITHDRAWN"));
        d.add(CollectionDef.of("recruitment", "communications", "Candidate communications", "COM", "SENT", "SENT", "FAILED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER"));
        d.add(CollectionDef.of("onboarding", "cases", "Onboarding cases", "ONB", "INITIATED", "INITIATED", "IN_PROGRESS", "COMPLETED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER").viewAll("MANAGER").ownerReadOnly()
                .transition("INITIATED", "IN_PROGRESS")
                .transition("IN_PROGRESS", "COMPLETED")
                .transition("*", "CANCELLED"));
        d.add(CollectionDef.of("onboarding", "tasks", "Onboarding checklist", "OTK", "PENDING", "PENDING", "IN_PROGRESS", "DONE", "BLOCKED").manage("HR_ADMIN", "HR_EXECUTIVE", "RECRUITER", "IT_ADMIN").ownerReadOnly()
                .transition("PENDING", "IN_PROGRESS", "ASSIGNEE", "OWNER")
                .transition("IN_PROGRESS", "DONE", "ASSIGNEE", "OWNER")
                .transition("PENDING", "DONE", "ASSIGNEE", "OWNER")
                .transition("*", "BLOCKED", "ASSIGNEE")
                .transition("BLOCKED", "PENDING", "ASSIGNEE"));
        d.add(CollectionDef.of("onboarding", "probation", "Probation tracking", "PRB", "ACTIVE", "ACTIVE", "CONFIRMED", "EXTENDED", "TERMINATED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").ownerReadOnly()
                .transition("ACTIVE", "CONFIRMED")
                .transition("ACTIVE", "EXTENDED")
                .transition("EXTENDED", "CONFIRMED")
                .transition("ACTIVE", "TERMINATED")
                .transition("EXTENDED", "TERMINATED"));
        return d;
    }
}
