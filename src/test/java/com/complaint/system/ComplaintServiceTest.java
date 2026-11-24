package com.complaint.system;

import com.complaint.system.dto.ComplaintResponse;
import com.complaint.system.dto.CreateComplaintRequest;
import com.complaint.system.dto.ResolveComplaintRequest;
import com.complaint.system.dto.TriageComplaintRequest;
import com.complaint.system.model.*;
import com.complaint.system.repository.ComplaintRepository;
import com.complaint.system.repository.UserRepository;
import com.complaint.system.service.ComplaintService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ComplaintServiceTest {

    @Mock
    private ComplaintRepository complaintRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ComplaintService complaintService;

    private User residentUser;
    private Complaint complaintRecord;

    @BeforeEach
    void init() {
        residentUser = new User("Resident Alpha", "res_alpha@housing.net", "secret_hash", Role.USER, "Unit-101");
        residentUser.setId(10L);

        complaintRecord = new Complaint(
                "Power issue in kitchen",
                "Circuit breaker tripped and will not reset",
                ComplaintCategory.ELECTRICITY,
                ComplaintPriority.MEDIUM,
                residentUser
        );
        complaintRecord.setId(200L);
        complaintRecord.setStatus(ComplaintStatus.OPEN);
    }

    @Test
    void whenCreateWithNullPriority_thenDefaultToMediumAndOpen() {
        CreateComplaintRequest req = new CreateComplaintRequest(
                "Power issue in kitchen",
                "Circuit breaker tripped and will not reset",
                ComplaintCategory.ELECTRICITY,
                null,
                10L
        );

        when(userRepository.findById(10L)).thenReturn(Optional.of(residentUser));
        when(complaintRepository.save(any(Complaint.class))).thenAnswer(i -> {
            Complaint c = i.getArgument(0);
            c.setId(200L);
            return c;
        });

        ComplaintResponse out = complaintService.createComplaint(req);

        assertNotNull(out);
        assertEquals(ComplaintPriority.MEDIUM, out.getPriority());
        assertEquals(ComplaintStatus.OPEN, out.getStatus());
        assertEquals("Unit-101", out.getRoomOrFlatNumber());
        verify(complaintRepository).save(any(Complaint.class));
    }

    @Test
    void whenTriage_thenPriorityAndStatusAreUpdated() {
        TriageComplaintRequest triage = new TriageComplaintRequest(
                ComplaintCategory.ELECTRICITY,
                ComplaintPriority.URGENT,
                ComplaintStatus.IN_PROGRESS,
                "Electrician requested"
        );

        when(complaintRepository.findById(200L)).thenReturn(Optional.of(complaintRecord));
        when(complaintRepository.save(any(Complaint.class))).thenAnswer(i -> i.getArgument(0));

        ComplaintResponse updated = complaintService.triageComplaint(200L, triage);

        assertEquals(ComplaintPriority.URGENT, updated.getPriority());
        assertEquals(ComplaintStatus.IN_PROGRESS, updated.getStatus());
        assertEquals("Electrician requested", updated.getAdminRemarks());
    }

    @Test
    void whenResolve_thenStatusIsResolvedWithNotes() {
        ResolveComplaintRequest resolve = new ResolveComplaintRequest("Sub-panel breaker replaced");

        when(complaintRepository.findById(200L)).thenReturn(Optional.of(complaintRecord));
        when(complaintRepository.save(any(Complaint.class))).thenAnswer(i -> i.getArgument(0));

        ComplaintResponse resolved = complaintService.resolveComplaint(200L, resolve);

        assertEquals(ComplaintStatus.RESOLVED, resolved.getStatus());
        assertNotNull(resolved.getResolvedAt());
        assertTrue(resolved.getAdminRemarks().contains("Sub-panel breaker replaced"));
    }

    @Test
    void whenClose_thenStatusIsClosedAndArchived() {
        when(complaintRepository.findById(200L)).thenReturn(Optional.of(complaintRecord));
        when(complaintRepository.save(any(Complaint.class))).thenAnswer(i -> i.getArgument(0));

        ComplaintResponse closed = complaintService.closeComplaint(200L, "Inspected and confirmed fully functional");

        assertEquals(ComplaintStatus.CLOSED, closed.getStatus());
        assertNotNull(closed.getClosedAt());
        assertTrue(closed.getAdminRemarks().contains("[Case Closed]"));
    }
}

