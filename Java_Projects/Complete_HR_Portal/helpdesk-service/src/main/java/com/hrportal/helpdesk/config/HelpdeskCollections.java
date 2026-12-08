package com.hrportal.helpdesk.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.hrportal.common.records.CollectionDef;
import com.hrportal.common.records.RecordCollections;

/** Declarative collection catalogue (access rules + status workflows) of hr-helpdesk-service. */
@Component
public class HelpdeskCollections implements RecordCollections {
    @Override
    public List<CollectionDef> collections() {
        List<CollectionDef> d = new ArrayList<>();
        d.add(CollectionDef.of("helpdesk", "tickets", "Helpdesk tickets", "TKT", "OPEN", "OPEN", "ASSIGNED", "IN_PROGRESS", "ESCALATED", "RESOLVED", "CLOSED", "REOPENED").manage("HR_ADMIN", "HR_EXECUTIVE", "IT_ADMIN").viewAll("PAYROLL_ADMIN", "FINANCE_ADMIN").selfCreate().ownerEditIn("OPEN").sla("URGENT", 1).sla("HIGH", 2).sla("MEDIUM", 4).sla("LOW", 7)
                .transition("OPEN", "ASSIGNED")
                .transition("ASSIGNED", "IN_PROGRESS", "ASSIGNEE")
                .transition("OPEN", "IN_PROGRESS", "ASSIGNEE")
                .transition("IN_PROGRESS", "ESCALATED", "ASSIGNEE")
                .transition("ASSIGNED", "ESCALATED", "ASSIGNEE")
                .transition("OPEN", "ESCALATED")
                .transition("IN_PROGRESS", "RESOLVED", "ASSIGNEE")
                .transition("ESCALATED", "RESOLVED", "ASSIGNEE")
                .transition("ASSIGNED", "RESOLVED", "ASSIGNEE")
                .transition("RESOLVED", "CLOSED", "OWNER")
                .transition("RESOLVED", "REOPENED", "OWNER")
                .transition("OPEN", "CLOSED", "OWNER")
                .transition("REOPENED", "ASSIGNED")
                .transition("REOPENED", "IN_PROGRESS", "ASSIGNEE")
                .transition("CLOSED", "REOPENED", "OWNER"));
        d.add(CollectionDef.of("helpdesk", "ticket-feedback", "Resolution feedback", "TFK", "SUBMITTED", "SUBMITTED").manage("HR_ADMIN", "HR_EXECUTIVE", "IT_ADMIN").selfCreate().ownerReadOnly());
        d.add(CollectionDef.of("helpdesk", "faqs", "FAQ", "FAQ", "PUBLISHED", "DRAFT", "PUBLISHED").manage("HR_ADMIN", "HR_EXECUTIVE", "IT_ADMIN").publicRead().publicWhen("PUBLISHED")
                .transition("DRAFT", "PUBLISHED")
                .transition("PUBLISHED", "DRAFT"));
        d.add(CollectionDef.of("helpdesk", "kb-articles", "Knowledge base", "KBA", "PUBLISHED", "DRAFT", "PUBLISHED").manage("HR_ADMIN", "HR_EXECUTIVE", "IT_ADMIN").publicRead().publicWhen("PUBLISHED")
                .transition("DRAFT", "PUBLISHED")
                .transition("PUBLISHED", "DRAFT"));
        d.add(CollectionDef.of("assets", "inventory", "Asset inventory", "AST", "AVAILABLE", "AVAILABLE", "ALLOCATED", "UNDER_REPAIR", "RETIRED").manage("IT_ADMIN", "HR_ADMIN").viewAll("HR_EXECUTIVE")
                .transition("AVAILABLE", "ALLOCATED")
                .transition("ALLOCATED", "AVAILABLE")
                .transition("*", "UNDER_REPAIR")
                .transition("UNDER_REPAIR", "AVAILABLE")
                .transition("*", "RETIRED"));
        d.add(CollectionDef.of("assets", "requests", "Asset requests", "ARQ", "REQUESTED", "REQUESTED", "APPROVED", "ALLOCATED", "REJECTED", "RETURNED").manage("IT_ADMIN", "HR_ADMIN").selfCreate().managerApproval().ownerEditIn("REQUESTED")
                .transition("REQUESTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("REQUESTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("APPROVED", "ALLOCATED")
                .transition("ALLOCATED", "RETURNED"));
        d.add(CollectionDef.of("assets", "allocations", "Asset allocations", "ALC", "ACTIVE", "ACTIVE", "RETURNED").manage("IT_ADMIN", "HR_ADMIN").ownerReadOnly()
                .transition("ACTIVE", "RETURNED"));
        return d;
    }
}
