package com.hrportal.common.records;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Declarative description of one record collection: who can read/create/manage it and its status workflow.
 * Authority names are matched against the caller's roles and permissions (SUPER_ADMIN always passes).
 * Special transition actors: OWNER (record owner), ASSIGNEE (approver / assignee), ANY (any authenticated user).
 */
public final class CollectionDef {
    public final String module;
    public final String name;
    public final String label;
    public final String refPrefix;
    public final String initialStatus;
    public final List<String> statuses = new ArrayList<>();
    public final Set<String> viewAll = new LinkedHashSet<>();
    public final Set<String> manage = new LinkedHashSet<>();
    public final Map<String, Set<String>> transitions = new LinkedHashMap<>();
    public boolean publicRead;
    public boolean selfCreate;
    public boolean resolveManager;
    public boolean ownerEditable = true;
    /** Statuses in which the owner may still edit/delete (e.g. DRAFT). Empty = any status. */
    public final Set<String> ownerEditStatuses = new LinkedHashSet<>();
    public final Set<String> publicStatuses = new LinkedHashSet<>();
    public final Map<String, Integer> slaDays = new LinkedHashMap<>();
    public String notifyTitle;

    private CollectionDef(String module, String name, String label, String refPrefix, String initialStatus) {
        this.module = module;
        this.name = name;
        this.label = label;
        this.refPrefix = refPrefix;
        this.initialStatus = initialStatus;
    }

    public static CollectionDef of(String module, String name, String label, String refPrefix, String initialStatus, String... statuses) {
        CollectionDef d = new CollectionDef(module, name, label, refPrefix, initialStatus);
        d.statuses.addAll(List.of(statuses));
        if (!d.statuses.contains(initialStatus)) d.statuses.add(0, initialStatus);
        return d;
    }

    public CollectionDef viewAll(String... a) {
        viewAll.addAll(List.of(a));
        return this;
    }

    public CollectionDef manage(String... a) {
        manage.addAll(List.of(a));
        return this;
    }

    public CollectionDef publicRead() {
        publicRead = true;
        return this;
    }

    /** For publicRead collections: non-managers only see records in these statuses (their own are always visible). */
    public CollectionDef publicWhen(String... st) {
        publicStatuses.addAll(List.of(st));
        return this;
    }

    /** Due date derived from priority when none is supplied (e.g. helpdesk SLA). */
    public CollectionDef sla(String priority, int days) {
        slaDays.put(priority, days);
        return this;
    }

    public CollectionDef selfCreate() {
        selfCreate = true;
        return this;
    }

    /** Resolve the owner's line manager as the default assignee on create (for approval flows). */
    public CollectionDef managerApproval() {
        resolveManager = true;
        return this;
    }

    public CollectionDef ownerEditIn(String... s) {
        ownerEditStatuses.addAll(List.of(s));
        return this;
    }

    public CollectionDef ownerReadOnly() {
        ownerEditable = false;
        return this;
    }

    /** Allow {@code from -> to} for the given actors. from "*" means any status. */
    public CollectionDef transition(String from, String to, String... actors) {
        transitions.computeIfAbsent(from + ">" + to, k -> new LinkedHashSet<>()).addAll(List.of(actors));
        return this;
    }
}
