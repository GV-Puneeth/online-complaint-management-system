package com.complaint.system.controller;

import com.complaint.system.dto.*;
import com.complaint.system.model.ComplaintCategory;
import com.complaint.system.model.ComplaintStatus;
import com.complaint.system.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    /**
     * Submit a new complaint (Resident / Student).
     * Defaults status to OPEN and priority to MEDIUM if not specified.
     */
    @PostMapping
    public ResponseEntity<ComplaintResponse> createComplaint(@Valid @RequestBody CreateComplaintRequest request) {
        ComplaintResponse created = complaintService.createComplaint(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * View complaint history and track status for a specific user.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ComplaintResponse>> getComplaintsByUser(@PathVariable Long userId) {
        List<ComplaintResponse> complaints = complaintService.getComplaintsByUser(userId);
        return ResponseEntity.ok(complaints);
    }

    /**
     * Fetch details and status updates for a single complaint.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ComplaintResponse> getComplaintById(@PathVariable Long id) {
        ComplaintResponse complaint = complaintService.getComplaintById(id);
        return ResponseEntity.ok(complaint);
    }

    /**
     * View all complaints with optional status and category filters (Admin module).
     */
    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> getAllComplaints(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) ComplaintCategory category) {
        List<ComplaintResponse> complaints = complaintService.getAllComplaints(status, category);
        return ResponseEntity.ok(complaints);
    }

    /**
     * Categorize complaint, assign/update priority, and update status or adminRemarks.
     */
    @PatchMapping("/{id}/triage")
    public ResponseEntity<ComplaintResponse> triageComplaint(
            @PathVariable Long id,
            @RequestBody TriageComplaintRequest request) {
        ComplaintResponse updated = complaintService.triageComplaint(id, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * Mark a complaint as RESOLVED (with optional resolution notes).
     */
    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ComplaintResponse> resolveComplaint(
            @PathVariable Long id,
            @RequestBody(required = false) ResolveComplaintRequest request) {
        ComplaintResponse resolved = complaintService.resolveComplaint(id, request);
        return ResponseEntity.ok(resolved);
    }

    /**
     * Mark a complaint as CLOSED (moves to historical cases archive).
     */
    @PatchMapping("/{id}/close")
    public ResponseEntity<ComplaintResponse> closeComplaint(
            @PathVariable Long id,
            @RequestBody(required = false) ResolveComplaintRequest request) {
        String remarks = request != null ? request.getResolutionNotes() : null;
        ComplaintResponse closed = complaintService.closeComplaint(id, remarks);
        return ResponseEntity.ok(closed);
    }

    /**
     * Summary dashboard statistics for admin / metrics overview.
     */
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        DashboardStatsResponse stats = complaintService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}

