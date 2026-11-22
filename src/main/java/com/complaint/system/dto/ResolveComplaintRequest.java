package com.complaint.system.dto;

public class ResolveComplaintRequest {

    private String resolutionNotes;

    public ResolveComplaintRequest() {
    }

    public ResolveComplaintRequest(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }
}

