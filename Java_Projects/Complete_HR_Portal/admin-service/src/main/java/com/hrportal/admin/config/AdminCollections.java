package com.hrportal.admin.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.hrportal.common.records.CollectionDef;
import com.hrportal.common.records.RecordCollections;

/** Declarative collection catalogue (access rules + status workflows) of hr-admin-service. */
@Component
public class AdminCollections implements RecordCollections {
    @Override
    public List<CollectionDef> collections() {
        List<CollectionDef> d = new ArrayList<>();
        d.add(CollectionDef.of("config", "workflows", "Workflow configuration", "WFL", "ACTIVE", "DRAFT", "ACTIVE", "INACTIVE").manage("HR_ADMIN").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "approval-hierarchies", "Approval hierarchies", "AHR", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "email-templates", "Email templates", "EML", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "notification-templates", "Notification templates", "NTP", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "document-templates", "Document templates", "DTP", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN", "RECRUITER").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "policies", "Company policies", "PLC", "PUBLISHED", "DRAFT", "PUBLISHED", "ARCHIVED").manage("HR_ADMIN").publicRead().publicWhen("PUBLISHED")
                .transition("DRAFT", "PUBLISHED")
                .transition("PUBLISHED", "ARCHIVED")
                .transition("ARCHIVED", "PUBLISHED"));
        d.add(CollectionDef.of("config", "system-settings", "System settings", "SET", "ACTIVE", "ACTIVE").manage("HR_ADMIN").viewAll("HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "feature-toggles", "Feature toggles", "FTG", "ENABLED", "ENABLED", "DISABLED").manage("HR_ADMIN").publicRead()
                .transition("ENABLED", "DISABLED")
                .transition("DISABLED", "ENABLED"));
        d.add(CollectionDef.of("config", "data-jobs", "Data import/export jobs", "DIJ", "COMPLETED", "QUEUED", "RUNNING", "COMPLETED", "FAILED").manage("HR_ADMIN", "HR_EXECUTIVE"));
        d.add(CollectionDef.of("config", "report-definitions", "Custom report definitions", "RPD", "ACTIVE", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE", "FINANCE_ADMIN", "PAYROLL_ADMIN", "PROJECT_MANAGER", "MANAGER").selfCreate().ownerEditIn("ACTIVE"));
        d.add(CollectionDef.of("config", "scheduled-reports", "Scheduled reports", "SCR", "ACTIVE", "ACTIVE", "PAUSED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerEditIn("ACTIVE", "PAUSED")
                .transition("ACTIVE", "PAUSED", "OWNER")
                .transition("PAUSED", "ACTIVE", "OWNER"));
        d.add(CollectionDef.of("workforce", "transfers", "Employee transfers", "TRF", "REQUESTED", "REQUESTED", "APPROVED", "COMPLETED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER")
                .transition("REQUESTED", "APPROVED")
                .transition("REQUESTED", "REJECTED")
                .transition("APPROVED", "COMPLETED"));
        d.add(CollectionDef.of("workforce", "movements", "Internal movements", "MOV", "REQUESTED", "REQUESTED", "APPROVED", "COMPLETED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER")
                .transition("REQUESTED", "APPROVED")
                .transition("REQUESTED", "REJECTED")
                .transition("APPROVED", "COMPLETED"));
        d.add(CollectionDef.of("workforce", "promotions", "Promotions", "PRM", "RECOMMENDED", "RECOMMENDED", "APPROVED", "EFFECTIVE", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER")
                .transition("RECOMMENDED", "APPROVED")
                .transition("RECOMMENDED", "REJECTED")
                .transition("APPROVED", "EFFECTIVE"));
        d.add(CollectionDef.of("workforce", "role-changes", "Role changes", "RCH", "REQUESTED", "REQUESTED", "APPROVED", "COMPLETED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER")
                .transition("REQUESTED", "APPROVED")
                .transition("REQUESTED", "REJECTED")
                .transition("APPROVED", "COMPLETED"));
        d.add(CollectionDef.of("workforce", "headcount-plans", "Headcount plans", "HCP", "PLANNED", "PLANNED", "APPROVED", "CLOSED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER", "FINANCE_ADMIN")
                .transition("PLANNED", "APPROVED")
                .transition("APPROVED", "CLOSED"));
        d.add(CollectionDef.of("workforce", "workforce-plans", "Workforce plans", "WFP", "DRAFT", "DRAFT", "APPROVED", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER", "FINANCE_ADMIN")
                .transition("DRAFT", "APPROVED")
                .transition("APPROVED", "ARCHIVED"));
        d.add(CollectionDef.of("profile", "dependents", "Family & dependents", "DEP", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate()
                .transition("ACTIVE", "INACTIVE", "OWNER")
                .transition("INACTIVE", "ACTIVE", "OWNER"));
        d.add(CollectionDef.of("profile", "tax-info", "Tax information", "TXI", "ACTIVE", "ACTIVE").manage("HR_ADMIN", "HR_EXECUTIVE", "PAYROLL_ADMIN").selfCreate());
        d.add(CollectionDef.of("profile", "change-requests", "Profile change requests", "PCR", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED")
                .transition("SUBMITTED", "REJECTED")
                .transition("SUBMITTED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("talent", "peer-reviews", "Peer reviews", "PRV", "REQUESTED", "REQUESTED", "SUBMITTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate()
                .transition("REQUESTED", "SUBMITTED", "ASSIGNEE", "OWNER"));
        d.add(CollectionDef.of("talent", "feedback-360", "360-degree feedback", "F36", "REQUESTED", "REQUESTED", "SUBMITTED", "CLOSED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate()
                .transition("REQUESTED", "SUBMITTED", "ASSIGNEE", "OWNER")
                .transition("SUBMITTED", "CLOSED"));
        d.add(CollectionDef.of("talent", "kpis", "KPI tracking", "KPI", "ACTIVE", "ACTIVE", "ACHIEVED", "MISSED", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerEditIn("ACTIVE")
                .transition("ACTIVE", "ACHIEVED", "OWNER")
                .transition("ACTIVE", "MISSED", "OWNER"));
        d.add(CollectionDef.of("talent", "kras", "Key Result Areas", "KRA", "ACTIVE", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerEditIn("ACTIVE"));
        d.add(CollectionDef.of("talent", "career-plans", "Career development plans", "CDP", "DRAFT", "DRAFT", "ACTIVE", "COMPLETED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerEditIn("DRAFT", "ACTIVE")
                .transition("DRAFT", "ACTIVE", "OWNER")
                .transition("ACTIVE", "COMPLETED", "OWNER"));
        d.add(CollectionDef.of("talent", "promotion-recommendations", "Promotion recommendations", "PRR", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED")
                .transition("SUBMITTED", "REJECTED"));
        d.add(CollectionDef.of("talent", "salary-recommendations", "Salary revision recommendations", "SRC", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE", "PAYROLL_ADMIN").viewAll("MANAGER").selfCreate().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED")
                .transition("SUBMITTED", "REJECTED"));
        d.add(CollectionDef.of("talent", "calibration", "Calibration sessions", "CAL", "PLANNED", "PLANNED", "COMPLETED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER")
                .transition("PLANNED", "COMPLETED"));
        d.add(CollectionDef.of("time", "on-duty", "On-duty requests", "OND", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().managerApproval().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("time", "overtime", "Overtime requests", "OVT", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE", "PAYROLL_ADMIN").selfCreate().managerApproval().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("time", "comp-off", "Compensatory-off earnings", "CMP", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED", "AVAILED", "EXPIRED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().managerApproval().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("APPROVED", "AVAILED", "OWNER"));
        d.add(CollectionDef.of("time", "short-leave", "Short leave", "SHL", "SUBMITTED", "SUBMITTED", "APPROVED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().managerApproval().ownerEditIn("SUBMITTED")
                .transition("SUBMITTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("projects-ext", "milestones", "Project milestones", "MLS", "PLANNED", "PLANNED", "IN_PROGRESS", "DONE", "DELAYED").manage("PROJECT_MANAGER", "HR_ADMIN").viewAll("MANAGER", "HR_EXECUTIVE", "FINANCE_ADMIN")
                .transition("PLANNED", "IN_PROGRESS")
                .transition("IN_PROGRESS", "DONE")
                .transition("*", "DELAYED")
                .transition("DELAYED", "IN_PROGRESS"));
        d.add(CollectionDef.of("projects-ext", "billing", "Project billing records", "BIL", "DRAFT", "DRAFT", "INVOICED", "PAID").manage("PROJECT_MANAGER", "FINANCE_ADMIN").viewAll("HR_ADMIN")
                .transition("DRAFT", "INVOICED")
                .transition("INVOICED", "PAID"));
        return d;
    }
}
