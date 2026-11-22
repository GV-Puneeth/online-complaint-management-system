package com.complaint.system.dto;

import com.complaint.system.model.ComplaintCategory;
import com.complaint.system.model.ComplaintPriority;
import com.complaint.system.model.ComplaintStatus;

public class TriageComplaintRequest {

    private ComplaintCategory category;
    private ComplaintPriority priority;
    private ComplaintStatus status;
    private String adminRemarks;

    public TriageComplaintRequest() {
    }

    public TriageComplaintRequest(ComplaintCategory category, ComplaintPriority priority, ComplaintStatus status, String adminRemarks) {
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.adminRemarks = adminRemarks;
    }

    public ComplaintCategory getCategory() {
        return category;
    }

    public void setCategory(ComplaintCategory category) {
        this.category = category;
    }

    public ComplaintPriority getPriority() {
        return priority;
    }

    public void setPriority(ComplaintPriority priority) {
        this.priority = priority;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }
}

