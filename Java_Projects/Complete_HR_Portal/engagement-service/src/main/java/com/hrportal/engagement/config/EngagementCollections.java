package com.hrportal.engagement.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.hrportal.common.records.CollectionDef;
import com.hrportal.common.records.RecordCollections;

/** Declarative collection catalogue (access rules + status workflows) of hr-engagement-service. */
@Component
public class EngagementCollections implements RecordCollections {
    @Override
    public List<CollectionDef> collections() {
        List<CollectionDef> d = new ArrayList<>();
        d.add(CollectionDef.of("engagement", "announcements", "Announcements", "ANN", "DRAFT", "DRAFT", "PUBLISHED", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("PUBLISHED")
                .transition("DRAFT", "PUBLISHED")
                .transition("PUBLISHED", "ARCHIVED")
                .transition("ARCHIVED", "PUBLISHED"));
        d.add(CollectionDef.of("engagement", "news", "Internal news", "NWS", "DRAFT", "DRAFT", "PUBLISHED", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("PUBLISHED")
                .transition("DRAFT", "PUBLISHED")
                .transition("PUBLISHED", "ARCHIVED"));
        d.add(CollectionDef.of("engagement", "events", "Company & team events", "EVT", "SCHEDULED", "SCHEDULED", "COMPLETED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE", "MANAGER").publicRead()
                .transition("SCHEDULED", "COMPLETED")
                .transition("SCHEDULED", "CANCELLED"));
        d.add(CollectionDef.of("engagement", "event-rsvps", "Event RSVPs", "RSV", "GOING", "GOING", "MAYBE", "DECLINED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate()
                .transition("*", "GOING", "OWNER")
                .transition("*", "MAYBE", "OWNER")
                .transition("*", "DECLINED", "OWNER"));
        d.add(CollectionDef.of("engagement", "recognitions", "Recognition & rewards", "RCG", "PUBLISHED", "PUBLISHED", "HIDDEN").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().selfCreate().ownerReadOnly()
                .transition("PUBLISHED", "HIDDEN")
                .transition("HIDDEN", "PUBLISHED"));
        d.add(CollectionDef.of("engagement", "badges", "Badges", "BDG", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead());
        d.add(CollectionDef.of("engagement", "appreciations", "Appreciation posts", "APP", "PUBLISHED", "PUBLISHED", "HIDDEN").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().selfCreate().ownerEditIn("PUBLISHED")
                .transition("PUBLISHED", "HIDDEN")
                .transition("HIDDEN", "PUBLISHED"));
        d.add(CollectionDef.of("engagement", "surveys", "Surveys", "SRV", "DRAFT", "DRAFT", "ACTIVE", "CLOSED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE", "CLOSED")
                .transition("DRAFT", "ACTIVE")
                .transition("ACTIVE", "CLOSED")
                .transition("CLOSED", "ACTIVE"));
        d.add(CollectionDef.of("engagement", "survey-responses", "Survey responses", "SRR", "SUBMITTED", "SUBMITTED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerReadOnly());
        d.add(CollectionDef.of("engagement", "polls", "Polls", "PLL", "ACTIVE", "DRAFT", "ACTIVE", "CLOSED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE", "CLOSED")
                .transition("DRAFT", "ACTIVE")
                .transition("ACTIVE", "CLOSED"));
        d.add(CollectionDef.of("engagement", "poll-votes", "Poll votes", "VOT", "CAST", "CAST").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().selfCreate().ownerReadOnly());
        d.add(CollectionDef.of("engagement", "feedback", "Employee feedback", "FDB", "NEW", "NEW", "REVIEWED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerEditIn("NEW")
                .transition("NEW", "REVIEWED"));
        d.add(CollectionDef.of("engagement", "suggestions", "Suggestion box", "SUG", "NEW", "NEW", "UNDER_REVIEW", "ACCEPTED", "REJECTED", "IMPLEMENTED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerEditIn("NEW")
                .transition("NEW", "UNDER_REVIEW")
                .transition("UNDER_REVIEW", "ACCEPTED")
                .transition("UNDER_REVIEW", "REJECTED")
                .transition("ACCEPTED", "IMPLEMENTED"));
        d.add(CollectionDef.of("engagement", "forum-topics", "Discussion forums", "FRM", "OPEN", "OPEN", "CLOSED", "HIDDEN").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().selfCreate().ownerEditIn("OPEN")
                .transition("OPEN", "CLOSED", "OWNER")
                .transition("CLOSED", "OPEN", "OWNER")
                .transition("*", "HIDDEN"));
        d.add(CollectionDef.of("learning", "courses", "Training catalog", "CRS", "ACTIVE", "DRAFT", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE")
                .transition("DRAFT", "ACTIVE")
                .transition("ACTIVE", "ARCHIVED")
                .transition("ARCHIVED", "ACTIVE"));
        d.add(CollectionDef.of("learning", "learning-paths", "Learning paths", "LPT", "ACTIVE", "DRAFT", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE")
                .transition("DRAFT", "ACTIVE")
                .transition("ACTIVE", "ARCHIVED"));
        d.add(CollectionDef.of("learning", "sessions", "Training calendar", "SES", "SCHEDULED", "SCHEDULED", "COMPLETED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead()
                .transition("SCHEDULED", "COMPLETED")
                .transition("SCHEDULED", "CANCELLED"));
        d.add(CollectionDef.of("learning", "enrollments", "Course enrollments", "ENL", "REQUESTED", "REQUESTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().managerApproval().ownerEditIn("REQUESTED")
                .transition("REQUESTED", "APPROVED", "ASSIGNEE", "MANAGER")
                .transition("REQUESTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("APPROVED", "IN_PROGRESS", "OWNER")
                .transition("IN_PROGRESS", "COMPLETED", "OWNER")
                .transition("APPROVED", "COMPLETED", "OWNER")
                .transition("REQUESTED", "CANCELLED", "OWNER")
                .transition("APPROVED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("learning", "assessments", "Assessments & quizzes", "ASM", "ACTIVE", "DRAFT", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE")
                .transition("DRAFT", "ACTIVE")
                .transition("ACTIVE", "ARCHIVED"));
        d.add(CollectionDef.of("learning", "assessment-attempts", "Assessment attempts", "ATT", "COMPLETED", "COMPLETED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerReadOnly());
        d.add(CollectionDef.of("learning", "certifications", "Certifications", "CRT", "ACTIVE", "ACTIVE", "EXPIRED", "REVOKED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerEditIn("ACTIVE")
                .transition("ACTIVE", "EXPIRED")
                .transition("EXPIRED", "ACTIVE", "OWNER"));
        d.add(CollectionDef.of("learning", "skills", "Employee skill matrix", "SKL", "ACTIVE", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER", "PROJECT_MANAGER").selfCreate().ownerEditIn("ACTIVE")
                .transition("ACTIVE", "ARCHIVED", "OWNER"));
        d.add(CollectionDef.of("learning", "skill-requirements", "Role skill requirements", "SKR", "ACTIVE", "ACTIVE", "ARCHIVED").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead());
        d.add(CollectionDef.of("learning", "training-feedback", "Training feedback", "TFB", "SUBMITTED", "SUBMITTED").manage("HR_ADMIN", "HR_EXECUTIVE").viewAll("MANAGER").selfCreate().ownerReadOnly());
        return d;
    }
}
