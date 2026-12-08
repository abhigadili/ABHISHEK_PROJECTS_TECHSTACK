package com.hrportal.common.records;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Year;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import com.hrportal.common.audit.AuditService;
import com.hrportal.common.exception.BadRequestException;
import com.hrportal.common.exception.ForbiddenOperationException;
import com.hrportal.common.exception.ResourceNotFoundException;
import com.hrportal.common.records.RecordRepositories.RecordAttachmentRepository;
import com.hrportal.common.records.RecordRepositories.RecordCommentRepository;
import com.hrportal.common.records.RecordRepositories.RecordRepository;
import com.hrportal.common.security.AuthenticatedUser;
import com.hrportal.common.security.CurrentUser;
import com.hrportal.common.storage.FileStorage;

import jakarta.persistence.criteria.Predicate;

@Service
@ConditionalOnProperty(name = "hr.records.enabled", havingValue = "true")
public class RecordService {
    private final RecordRepository repo;
    private final RecordCommentRepository comments;
    private final RecordAttachmentRepository attachments;
    private final FileStorage storage;
    private final AuditService audit;
    private final Map<String, CollectionDef> defs = new LinkedHashMap<>();
    private final RestClient employeeClient;

    public RecordService(RecordRepository repo, RecordCommentRepository comments, RecordAttachmentRepository attachments,
                         FileStorage storage, AuditService audit, List<RecordCollections> registries,
                         @Value("${hr.services.employee.url}") String employeeUrl) {
        this.repo = repo;
        this.comments = comments;
        this.attachments = attachments;
        this.storage = storage;
        this.audit = audit;
        this.employeeClient = RestClient.builder().baseUrl(employeeUrl).build();
        for (RecordCollections r : registries) for (CollectionDef d : r.collections()) defs.put(d.module + "/" + d.name, d);
    }

    // ------------------------------------------------------------------ definitions / access
    public List<CollectionDef> definitions() {
        return new ArrayList<>(defs.values());
    }

    public CollectionDef def(String module, String collection) {
        CollectionDef d = defs.get(module + "/" + collection);
        if (d == null) throw new ResourceNotFoundException("Unknown collection " + module + "/" + collection);
        return d;
    }

    private static Set<String> authorities(AuthenticatedUser u) {
        Set<String> s = new java.util.HashSet<>(u.roles());
        s.addAll(u.permissions());
        return s;
    }

    private static boolean has(AuthenticatedUser u, Set<String> required) {
        if (u.roles().contains("SUPER_ADMIN")) return true;
        Set<String> a = authorities(u);
        for (String r : required) if (a.contains(r)) return true;
        return false;
    }

    public boolean canViewAll(CollectionDef d, AuthenticatedUser u) {
        return d.publicRead || has(u, d.viewAll) || has(u, d.manage);
    }

    public boolean canManage(CollectionDef d, AuthenticatedUser u) {
        return has(u, d.manage);
    }

    private boolean isOwnerOrAssignee(RecordEntity r, AuthenticatedUser u) {
        String e = u.employeeId();
        return e != null && (e.equals(r.getOwnerEmployeeId()) || e.equals(r.getAssigneeEmployeeId()));
    }

    private void checkRead(CollectionDef d, RecordEntity r, AuthenticatedUser u) {
        boolean privileged = has(u, d.viewAll) || has(u, d.manage);
        boolean visiblePublic = d.publicRead && (privileged || d.publicStatuses.isEmpty() || d.publicStatuses.contains(r.getStatus()));
        if (!visiblePublic && !isOwnerOrAssignee(r, u) && !(canViewAll(d, u) && !d.publicRead)) throw new ForbiddenOperationException("You cannot view this record");
    }

    // ------------------------------------------------------------------ queries
    @Transactional(readOnly = true)
    public Page<RecordEntity> search(String module, String collection, String q, String status, String scope, String category,
                                     String ownerId, String assigneeId, Pageable pageable) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        boolean all = canViewAll(d, u);
        String me = u.employeeId();
        Specification<RecordEntity> spec = (root, cq, cb) -> {
            List<Predicate> p = new ArrayList<>();
            p.add(cb.equal(root.get("module"), module));
            p.add(cb.equal(root.get("collection"), collection));
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase() + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("title")), like), cb.like(cb.lower(root.get("refCode")), like),
                        cb.like(cb.lower(root.get("ownerName")), like), cb.like(cb.lower(root.get("category")), like)));
            }
            if (status != null && !status.isBlank()) {
                p.add(root.get("status").in((Object[]) status.split(",")));
            }
            if (category != null && !category.isBlank()) p.add(cb.equal(root.get("category"), category));
            if (ownerId != null && !ownerId.isBlank()) p.add(cb.equal(root.get("ownerEmployeeId"), ownerId));
            if (assigneeId != null && !assigneeId.isBlank()) p.add(cb.equal(root.get("assigneeEmployeeId"), assigneeId));
            boolean privileged = has(u, d.viewAll) || has(u, d.manage);
            if (d.publicRead && !privileged && !d.publicStatuses.isEmpty()) {
                Predicate pub = root.get("status").in(d.publicStatuses.toArray());
                p.add(me == null ? pub : cb.or(pub, cb.equal(root.get("ownerEmployeeId"), me)));
            }
            boolean mineOnly = "mine".equalsIgnoreCase(scope);
            boolean toMe = "assigned".equalsIgnoreCase(scope);
            if (toMe) {
                p.add(me == null ? cb.disjunction() : cb.equal(root.get("assigneeEmployeeId"), me));
            } else if (mineOnly || (!all)) {
                p.add(me == null ? cb.disjunction() : cb.or(cb.equal(root.get("ownerEmployeeId"), me),
                        mineOnly ? cb.disjunction() : cb.equal(root.get("assigneeEmployeeId"), me)));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
        return repo.findAll(spec, pageable);
    }

    @Transactional(readOnly = true)
    public RecordEntity get(String module, String collection, String id) {
        CollectionDef d = def(module, collection);
        RecordEntity r = load(module, collection, id);
        checkRead(d, r, CurrentUser.require());
        return r;
    }

    private RecordEntity load(String module, String collection, String id) {
        RecordEntity r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Record not found"));
        if (!r.getModule().equals(module) || !r.getCollection().equals(collection)) throw new ResourceNotFoundException("Record not found");
        return r;
    }

    // ------------------------------------------------------------------ mutations
    public record Input(String title, String category, String priority, BigDecimal amount, LocalDate dueDate, String status,
                        String ownerEmployeeId, String ownerName, String assigneeEmployeeId, Map<String, Object> data) { }

    @Transactional
    public RecordEntity create(String module, String collection, Input in) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        boolean manager = canManage(d, u);
        if (!manager && !d.selfCreate) throw new ForbiddenOperationException("You are not allowed to create " + d.label);
        if (in.title() == null || in.title().isBlank()) throw new BadRequestException("title is required");
        RecordEntity r = new RecordEntity();
        r.setModule(module);
        r.setCollection(collection);
        r.setTitle(in.title().trim());
        r.setCategory(in.category());
        r.setPriority(in.priority());
        r.setAmount(in.amount());
        r.setDueDate(in.dueDate());
        r.setData(in.data() == null ? new LinkedHashMap<>() : new LinkedHashMap<>(in.data()));
        String st = in.status();
        r.setStatus(manager && st != null && d.statuses.contains(st) ? st : d.initialStatus);
        // owner: a manager may create on behalf of someone; everybody else owns their own record
        if (manager && in.ownerEmployeeId() != null && !in.ownerEmployeeId().isBlank()) {
            r.setOwnerEmployeeId(in.ownerEmployeeId());
            r.setOwnerName(in.ownerName());
        } else {
            r.setOwnerEmployeeId(u.employeeId());
            Map<String, Object> me = d.resolveManager || u.employeeId() != null ? lookupSelf() : Map.of();
            r.setOwnerName(first(me.get("fullName"), name(me), in.ownerName(), u.username()));
            if (d.resolveManager && in.assigneeEmployeeId() == null) {
                Object m = first2(me.get("managerId"), me.get("reportingManagerId"));
                if (m != null) r.setAssigneeEmployeeId(m.toString());
            }
        }
        if (in.assigneeEmployeeId() != null && !in.assigneeEmployeeId().isBlank()) r.setAssigneeEmployeeId(in.assigneeEmployeeId());
        if (r.getDueDate() == null && r.getPriority() != null && d.slaDays.containsKey(r.getPriority())) r.setDueDate(LocalDate.now().plusDays(d.slaDays.get(r.getPriority())));
        r.setRefCode(nextRef(d));
        r = repo.save(r);
        addEntry(r.getId(), "STATUS", "Created as " + r.getStatus());
        audit.record(module + "." + collection, r.getId(), "CREATE", r.getTitle());
        return r;
    }

    @Transactional
    public RecordEntity update(String module, String collection, String id, Input in) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        RecordEntity r = load(module, collection, id);
        boolean manager = canManage(d, u);
        boolean owner = u.employeeId() != null && u.employeeId().equals(r.getOwnerEmployeeId());
        if (!manager) {
            if (!(owner && d.ownerEditable && (d.ownerEditStatuses.isEmpty() || d.ownerEditStatuses.contains(r.getStatus()))))
                throw new ForbiddenOperationException("You cannot modify this record");
        }
        if (in.title() != null && !in.title().isBlank()) r.setTitle(in.title().trim());
        if (in.category() != null) r.setCategory(in.category());
        if (in.priority() != null) r.setPriority(in.priority());
        if (in.amount() != null) r.setAmount(in.amount());
        if (in.dueDate() != null) r.setDueDate(in.dueDate());
        if (in.data() != null) r.setData(new LinkedHashMap<>(in.data()));
        if (manager && in.assigneeEmployeeId() != null) r.setAssigneeEmployeeId(in.assigneeEmployeeId().isBlank() ? null : in.assigneeEmployeeId());
        if (manager && in.ownerEmployeeId() != null && !in.ownerEmployeeId().isBlank()) {
            r.setOwnerEmployeeId(in.ownerEmployeeId());
            if (in.ownerName() != null) r.setOwnerName(in.ownerName());
        }
        audit.record(module + "." + collection, r.getId(), "UPDATE", r.getTitle());
        return repo.save(r);
    }

    @Transactional
    public void delete(String module, String collection, String id) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        RecordEntity r = load(module, collection, id);
        boolean owner = u.employeeId() != null && u.employeeId().equals(r.getOwnerEmployeeId());
        if (!canManage(d, u) && !(owner && (d.ownerEditStatuses.isEmpty() || d.ownerEditStatuses.contains(r.getStatus()))))
            throw new ForbiddenOperationException("You cannot delete this record");
        r.markDeleted();
        repo.save(r);
        audit.record(module + "." + collection, r.getId(), "DELETE", r.getTitle());
    }

    @Transactional
    public RecordEntity transition(String module, String collection, String id, String to, String comment) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        RecordEntity r = load(module, collection, id);
        String from = r.getStatus();
        if (!d.statuses.contains(to)) throw new BadRequestException("Unknown status " + to);
        if (!canTransition(d, u, r, to)) throw new ForbiddenOperationException("You are not allowed to move this record to " + to);
        r.setStatus(to);
        repo.save(r);
        addEntry(r.getId(), "STATUS", from + " -> " + to + (comment == null || comment.isBlank() ? "" : ": " + comment.trim()));
        audit.record(module + "." + collection, r.getId(), "TRANSITION", from + "->" + to);
        return r;
    }

    private Set<String> actorsFor(CollectionDef d, String from, String to) {
        Set<String> actors = d.transitions.get(from + ">" + to);
        return actors != null ? actors : d.transitions.get("*>" + to);
    }

    public boolean canTransition(CollectionDef d, AuthenticatedUser u, RecordEntity r, String to) {
        if (!d.statuses.contains(to) || to.equals(r.getStatus())) return false;
        Set<String> actors = actorsFor(d, r.getStatus(), to);
        if (actors == null) return false;
        String me = u.employeeId();
        return canManage(d, u) || has(u, actors) || actors.contains("ANY")
                || (actors.contains("OWNER") && me != null && me.equals(r.getOwnerEmployeeId()))
                || (actors.contains("ASSIGNEE") && me != null && me.equals(r.getAssigneeEmployeeId()));
    }

    /** Statuses the caller can move the record to right now (drives the action buttons of the UI). */
    public List<String> nextStatuses(RecordEntity r) {
        CollectionDef d = def(r.getModule(), r.getCollection());
        AuthenticatedUser u = CurrentUser.require();
        List<String> out = new ArrayList<>();
        for (String s : d.statuses) if (canTransition(d, u, r, s)) out.add(s);
        return out;
    }

    // ------------------------------------------------------------------ comments / attachments / stats
    @Transactional(readOnly = true)
    public List<RecordComment> timeline(String module, String collection, String id) {
        get(module, collection, id);
        return comments.findByRecordIdOrderByCreatedAtAsc(id);
    }

    @Transactional
    public RecordComment comment(String module, String collection, String id, String body) {
        get(module, collection, id);
        if (body == null || body.isBlank()) throw new BadRequestException("comment is required");
        return addEntry(id, "COMMENT", body.trim());
    }

    private RecordComment addEntry(String recordId, String kind, String body) {
        RecordComment c = new RecordComment();
        c.setRecordId(recordId);
        AuthenticatedUser u = CurrentUser.get().orElse(null);
        c.setAuthorEmployeeId(u == null ? null : u.employeeId());
        c.setAuthorName(u == null ? "system" : u.username());
        c.setKind(kind);
        c.setBody(body.length() > 3900 ? body.substring(0, 3900) : body);
        return comments.save(c);
    }

    @Transactional(readOnly = true)
    public List<RecordAttachment> attachments(String module, String collection, String id) {
        get(module, collection, id);
        return attachments.findByRecordIdOrderByCreatedAtAsc(id);
    }

    @Transactional
    public RecordAttachment attach(String module, String collection, String id, String name, String contentType, InputStream in) throws IOException {
        get(module, collection, id);
        FileStorage.StoredFile sf = storage.store(module + "/" + collection + "/" + id, name, in);
        RecordAttachment a = new RecordAttachment();
        a.setRecordId(id);
        a.setFileName(name == null ? "file" : name);
        a.setContentType(contentType);
        a.setSizeBytes(sf.sizeBytes());
        a.setStoragePath(sf.relativePath());
        return attachments.save(a);
    }

    @Transactional(readOnly = true)
    public Optional<RecordAttachment> attachment(String module, String collection, String id, String attachmentId) {
        get(module, collection, id);
        return attachments.findById(attachmentId).filter(a -> a.getRecordId().equals(id));
    }

    public InputStream open(RecordAttachment a) throws IOException {
        return storage.open(a.getStoragePath());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(String module, String collection) {
        CollectionDef d = def(module, collection);
        AuthenticatedUser u = CurrentUser.require();
        if (!canViewAll(d, u)) throw new ForbiddenOperationException("Statistics are restricted");
        Map<String, Object> out = new LinkedHashMap<>();
        List<Map<String, Object>> byStatus = new ArrayList<>();
        long total = 0;
        BigDecimal sum = BigDecimal.ZERO;
        for (Object[] row : repo.statusStats(module, collection)) {
            long c = ((Number) row[1]).longValue();
            BigDecimal a = new BigDecimal(row[2].toString());
            total += c;
            sum = sum.add(a);
            byStatus.add(Map.of("status", row[0], "count", c, "amount", a));
        }
        out.put("total", total);
        out.put("totalAmount", sum);
        out.put("byStatus", byStatus);
        out.put("byMonth", rows(repo.monthlyStats(module, collection)));
        out.put("byCategory", rows(repo.categoryStats(module, collection)));
        return out;
    }

    private static List<Map<String, Object>> rows(List<Object[]> src) {
        List<Map<String, Object>> l = new ArrayList<>();
        for (Object[] r : src) l.add(Map.of("key", String.valueOf(r[0]), "count", ((Number) r[1]).longValue(), "amount", new BigDecimal(r[2].toString())));
        return l;
    }

    // ------------------------------------------------------------------ helpers
    private String nextRef(CollectionDef d) {
        String prefix = d.refPrefix + "-" + Year.now().getValue() + "-";
        long n = repo.countByModuleAndCollectionAndRefCodeStartingWith(d.module, d.name, prefix) + 1;
        return prefix + String.format("%05d", n);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> lookupSelf() {
        try {
            String token = CurrentUser.token();
            if (token == null || CurrentUser.employeeId() == null) return Map.of();
            Map<String, Object> m = employeeClient.get().uri("/api/v1/employees/me").header("Authorization", "Bearer " + token)
                    .retrieve().body(Map.class);
            return m == null ? Map.of() : m;
        } catch (Exception e) {
            return Map.of();
        }
    }

    private static String name(Map<String, Object> m) {
        Object f = m.get("firstName"), l = m.get("lastName");
        return f == null ? null : (f + " " + (l == null ? "" : l)).trim();
    }

    private static String first(Object... v) {
        for (Object o : v) if (o != null && !o.toString().isBlank()) return o.toString();
        return null;
    }

    private static Object first2(Object a, Object b) {
        return a != null ? a : b;
    }
}
