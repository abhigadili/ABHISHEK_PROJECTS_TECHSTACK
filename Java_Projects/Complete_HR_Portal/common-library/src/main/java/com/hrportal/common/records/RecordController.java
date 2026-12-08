package com.hrportal.common.records;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.hrportal.common.exception.ResourceNotFoundException;
import com.hrportal.common.security.CurrentUser;
import com.hrportal.common.web.PageRequests;
import com.hrportal.common.web.PageResponse;

import io.swagger.v3.oas.annotations.tags.Tag;

/** Generic workflow-record REST API: /api/v1/{module}/{collection}[/{id}[/transition|comments|attachments]]. */
@Tag(name = "Records")
@RestController
@RequestMapping("/api/v1/{module}")
@ConditionalOnProperty(name = "hr.records.enabled", havingValue = "true")
public class RecordController {
    private static final Set<String> SORT = Set.of("createdAt", "updatedAt", "title", "status", "dueDate", "amount", "refCode", "priority", "category", "ownerName");
    private final RecordService service;

    public RecordController(RecordService service) {
        this.service = service;
    }

    public record RecordView(String id, String module, String collection, String refCode, String title, String status, String ownerEmployeeId,
                             String ownerName, String assigneeEmployeeId, String category, String priority, BigDecimal amount,
                             LocalDate dueDate, Map<String, Object> data, Object createdAt, Object updatedAt, String createdBy,
                             boolean canEdit, List<String> nextStatuses) { }

    public record TransitionRequest(String to, String comment) { }

    public record CommentRequest(String body) { }

    private RecordView view(RecordEntity r) {
        var d = service.def(r.getModule(), r.getCollection());
        var u = CurrentUser.require();
        boolean own = u.employeeId() != null && u.employeeId().equals(r.getOwnerEmployeeId());
        boolean edit = service.canManage(d, u) || (own && d.ownerEditable && (d.ownerEditStatuses.isEmpty() || d.ownerEditStatuses.contains(r.getStatus())));
        return new RecordView(r.getId(), r.getModule(), r.getCollection(), r.getRefCode(), r.getTitle(), r.getStatus(), r.getOwnerEmployeeId(),
                r.getOwnerName(), r.getAssigneeEmployeeId(), r.getCategory(), r.getPriority(), r.getAmount(), r.getDueDate(), r.getData(),
                r.getCreatedAt(), r.getUpdatedAt(), r.getCreatedBy(), edit, service.nextStatuses(r));
    }

    @GetMapping("/collections")
    public List<Map<String, Object>> collections(@PathVariable String module) {
        var u = CurrentUser.require();
        return service.definitions().stream().filter(d -> d.module.equals(module)).map(d -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", d.name);
            m.put("label", d.label);
            m.put("statuses", d.statuses);
            m.put("initialStatus", d.initialStatus);
            m.put("canViewAll", service.canViewAll(d, u));
            m.put("canManage", service.canManage(d, u));
            m.put("selfCreate", d.selfCreate);
            m.put("transitions", d.transitions.keySet());
            return m;
        }).toList();
    }

    @GetMapping("/{collection}")
    public PageResponse<RecordView> list(@PathVariable String module, @PathVariable String collection,
                                         @RequestParam(required = false) String q, @RequestParam(required = false) String status,
                                         @RequestParam(required = false) String scope, @RequestParam(required = false) String category,
                                         @RequestParam(required = false) String ownerId, @RequestParam(required = false) String assigneeId,
                                         @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
                                         @RequestParam(required = false) String sort) {
        return PageResponse.of(service.search(module, collection, q, status, scope, category, ownerId, assigneeId,
                PageRequests.of(page, size, sort == null ? "createdAt,desc" : sort, SORT, "createdAt")), this::view);
    }

    @GetMapping("/{collection}/stats")
    public Map<String, Object> stats(@PathVariable String module, @PathVariable String collection) {
        return service.stats(module, collection);
    }

    @GetMapping("/{collection}/{id}")
    public RecordView get(@PathVariable String module, @PathVariable String collection, @PathVariable String id) {
        return view(service.get(module, collection, id));
    }

    @PostMapping("/{collection}")
    @ResponseStatus(HttpStatus.CREATED)
    public RecordView create(@PathVariable String module, @PathVariable String collection, @RequestBody RecordService.Input in) {
        return view(service.create(module, collection, in));
    }

    @PutMapping("/{collection}/{id}")
    public RecordView update(@PathVariable String module, @PathVariable String collection, @PathVariable String id, @RequestBody RecordService.Input in) {
        return view(service.update(module, collection, id, in));
    }

    @DeleteMapping("/{collection}/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String module, @PathVariable String collection, @PathVariable String id) {
        service.delete(module, collection, id);
    }

    @PostMapping("/{collection}/{id}/transition")
    public RecordView transition(@PathVariable String module, @PathVariable String collection, @PathVariable String id, @RequestBody TransitionRequest req) {
        return view(service.transition(module, collection, id, req.to(), req.comment()));
    }

    @GetMapping("/{collection}/{id}/comments")
    public List<RecordComment> timeline(@PathVariable String module, @PathVariable String collection, @PathVariable String id) {
        return service.timeline(module, collection, id);
    }

    @PostMapping("/{collection}/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public RecordComment comment(@PathVariable String module, @PathVariable String collection, @PathVariable String id, @RequestBody CommentRequest req) {
        return service.comment(module, collection, id, req.body());
    }

    @GetMapping("/{collection}/{id}/attachments")
    public List<RecordAttachment> attachments(@PathVariable String module, @PathVariable String collection, @PathVariable String id) {
        return service.attachments(module, collection, id);
    }

    @PostMapping(value = "/{collection}/{id}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public RecordAttachment attach(@PathVariable String module, @PathVariable String collection, @PathVariable String id,
                                   @RequestParam("file") MultipartFile file) throws IOException {
        return service.attach(module, collection, id, file.getOriginalFilename(), file.getContentType(), file.getInputStream());
    }

    @GetMapping("/{collection}/{id}/attachments/{attachmentId}")
    public ResponseEntity<InputStreamResource> download(@PathVariable String module, @PathVariable String collection, @PathVariable String id,
                                                        @PathVariable String attachmentId) throws IOException {
        RecordAttachment a = service.attachment(module, collection, id, attachmentId).orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + a.getFileName().replace("\"", "") + "\"")
                .contentType(a.getContentType() == null ? MediaType.APPLICATION_OCTET_STREAM : MediaType.parseMediaType(a.getContentType()))
                .contentLength(a.getSizeBytes()).body(new InputStreamResource(service.open(a)));
    }
}
