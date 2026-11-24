package com.complaint.system.service;

import com.complaint.system.dto.*;
import com.complaint.system.exception.ResourceNotFoundException;
import com.complaint.system.model.*;
import com.complaint.system.repository.ComplaintRepository;
import com.complaint.system.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public ComplaintService(ComplaintRepository complaintRepository, UserRepository userRepository) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ComplaintResponse createComplaint(CreateComplaintRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        Complaint complaint = new Complaint();
        complaint.setTitle(request.getTitle().trim());
        complaint.setDescription(request.getDescription().trim());
        complaint.setCategory(request.getCategory());
        complaint.setPriority(request.getPriority() != null ? request.getPriority() : ComplaintPriority.MEDIUM);
        complaint.setStatus(ComplaintStatus.OPEN);
        complaint.setUser(user);

        Complaint saved = complaintRepository.save(complaint);
        return ComplaintResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaintsByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(ComplaintResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaintById(Long id) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));
        return ComplaintResponse.fromEntity(complaint);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAllComplaints(ComplaintStatus status, ComplaintCategory category) {
        List<Complaint> complaints;
        if (status != null && category != null) {
            complaints = complaintRepository.findByStatusAndCategoryOrderByCreatedAtDesc(status, category);
        } else if (status != null) {
            complaints = complaintRepository.findByStatusOrderByCreatedAtDesc(status);
        } else if (category != null) {
            complaints = complaintRepository.findByCategoryOrderByCreatedAtDesc(category);
        } else {
            complaints = complaintRepository.findAllByOrderByCreatedAtDesc();
        }

        return complaints.stream()
                .map(ComplaintResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public ComplaintResponse triageComplaint(Long id, TriageComplaintRequest request) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        if (request.getCategory() != null) {
            complaint.setCategory(request.getCategory());
        }
        if (request.getPriority() != null) {
            complaint.setPriority(request.getPriority());
        }
        if (request.getStatus() != null) {
            complaint.setStatus(request.getStatus());
            if (request.getStatus() == ComplaintStatus.RESOLVED && complaint.getResolvedAt() == null) {
                complaint.setResolvedAt(LocalDateTime.now());
            } else if (request.getStatus() == ComplaintStatus.CLOSED) {
                if (complaint.getResolvedAt() == null) {
                    complaint.setResolvedAt(LocalDateTime.now());
                }
                if (complaint.getClosedAt() == null) {
                    complaint.setClosedAt(LocalDateTime.now());
                }
            }
        }
        if (request.getAdminRemarks() != null && !request.getAdminRemarks().isBlank()) {
            complaint.setAdminRemarks(request.getAdminRemarks().trim());
        }

        Complaint saved = complaintRepository.save(complaint);
        return ComplaintResponse.fromEntity(saved);
    }

    @Transactional
    public ComplaintResponse resolveComplaint(Long id, ResolveComplaintRequest request) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        complaint.setStatus(ComplaintStatus.RESOLVED);
        if (complaint.getResolvedAt() == null) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        if (request != null && request.getResolutionNotes() != null && !request.getResolutionNotes().isBlank()) {
            String existing = complaint.getAdminRemarks() != null ? complaint.getAdminRemarks() + "\n" : "";
            complaint.setAdminRemarks(existing + "[Resolution]: " + request.getResolutionNotes().trim());
        }

        Complaint saved = complaintRepository.save(complaint);
        return ComplaintResponse.fromEntity(saved);
    }

    @Transactional
    public ComplaintResponse closeComplaint(Long id, String closingRemarks) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        complaint.setStatus(ComplaintStatus.CLOSED);
        if (complaint.getResolvedAt() == null) {
            complaint.setResolvedAt(LocalDateTime.now());
        }
        if (complaint.getClosedAt() == null) {
            complaint.setClosedAt(LocalDateTime.now());
        }

        if (closingRemarks != null && !closingRemarks.isBlank()) {
            String existing = complaint.getAdminRemarks() != null ? complaint.getAdminRemarks() + "\n" : "";
            complaint.setAdminRemarks(existing + "[Case Closed]: " + closingRemarks.trim());
        }

        Complaint saved = complaintRepository.save(complaint);
        return ComplaintResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long total = complaintRepository.count();
        long open = complaintRepository.countByStatus(ComplaintStatus.OPEN);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long closed = complaintRepository.countByStatus(ComplaintStatus.CLOSED);

        return new DashboardStatsResponse(total, open, inProgress, resolved, closed);
    }
}

