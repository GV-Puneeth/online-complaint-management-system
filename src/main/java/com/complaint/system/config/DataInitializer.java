package com.complaint.system.config;

import com.complaint.system.model.*;
import com.complaint.system.repository.ComplaintRepository;
import com.complaint.system.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           ComplaintRepository complaintRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Seed default Admin if not exists
        userRepository.findByEmail("admin@campus.edu").orElseGet(() -> {
            User newAdmin = new User();
            newAdmin.setFullName("Campus Admin & Estate Manager");
            newAdmin.setEmail("admin@campus.edu");
            newAdmin.setPasswordHash(passwordEncoder.encode("admin123"));
            newAdmin.setRole(Role.ADMIN);
            newAdmin.setRoomOrFlatNumber("Admin Office B-102");
            return userRepository.save(newAdmin);
        });

        // Seed demo resident/student if not exists
        User student = userRepository.findByEmail("alex@campus.edu").orElseGet(() -> {
            User newStudent = new User();
            newStudent.setFullName("Alex Johnson");
            newStudent.setEmail("alex@campus.edu");
            newStudent.setPasswordHash(passwordEncoder.encode("student123"));
            newStudent.setRole(Role.USER);
            newStudent.setRoomOrFlatNumber("Block B - Room 304");
            return userRepository.save(newStudent);
        });

        // Seed second demo resident
        User resident2 = userRepository.findByEmail("priya@campus.edu").orElseGet(() -> {
            User newResident = new User();
            newResident.setFullName("Priya Sharma");
            newResident.setEmail("priya@campus.edu");
            newResident.setPasswordHash(passwordEncoder.encode("resident123"));
            newResident.setRole(Role.USER);
            newResident.setRoomOrFlatNumber("Tower 2 - Flat 502");
            return userRepository.save(newResident);
        });

        // Seed initial complaints if table is empty
        if (complaintRepository.count() == 0) {
            Complaint c1 = new Complaint();
            c1.setTitle("Water leakage in bathroom ceiling");
            c1.setDescription("Persistent dripping from the bathroom ceiling above flat 304. Moisture is spreading along the wall.");
            c1.setCategory(ComplaintCategory.WATER_SUPPLY);
            c1.setPriority(ComplaintPriority.HIGH);
            c1.setStatus(ComplaintStatus.IN_PROGRESS);
            c1.setAdminRemarks("Plumber assigned and scheduled inspection today between 2:00 PM and 3:30 PM.");
            c1.setUser(student);
            complaintRepository.save(c1);

            Complaint c2 = new Complaint();
            c2.setTitle("Corridor Wi-Fi access point offline");
            c2.setDescription("The Wi-Fi access point on the 3rd floor corridor is displaying a steady red indicator. No wireless coverage in rooms 301-306.");
            c2.setCategory(ComplaintCategory.INTERNET);
            c2.setPriority(ComplaintPriority.MEDIUM);
            c2.setStatus(ComplaintStatus.OPEN);
            c2.setUser(student);
            complaintRepository.save(c2);

            Complaint c3 = new Complaint();
            c3.setTitle("Elevator 2 making grinding sound");
            c3.setDescription("Elevator 2 in Tower 2 produces an unusual vibration and grinding sound when traveling between floors 4 and 6.");
            c3.setCategory(ComplaintCategory.HOSTEL_MAINTENANCE);
            c3.setPriority(ComplaintPriority.URGENT);
            c3.setStatus(ComplaintStatus.IN_PROGRESS);
            c3.setAdminRemarks("Maintenance technician summoned; technician on-site performing emergency diagnostic.");
            c3.setUser(resident2);
            complaintRepository.save(c3);

            Complaint c4 = new Complaint();
            c4.setTitle("Corridor fluorescent light replaced");
            c4.setDescription("Outside flat 502 the fluorescent light fixture was flickering and making high pitched hum.");
            c4.setCategory(ComplaintCategory.ELECTRICITY);
            c4.setPriority(ComplaintPriority.LOW);
            c4.setStatus(ComplaintStatus.RESOLVED);
            c4.setResolvedAt(LocalDateTime.now().minusHours(3));
            c4.setAdminRemarks("Replaced old ballast and installed energy-efficient 20W LED fixture. Tested operational.");
            c4.setUser(resident2);
            complaintRepository.save(c4);

            Complaint c5 = new Complaint();
            c5.setTitle("Water heater temperature calibration");
            c5.setDescription("Water temperature in shower 304 was fluctuating erratically during morning peak hours.");
            c5.setCategory(ComplaintCategory.WATER_SUPPLY);
            c5.setPriority(ComplaintPriority.MEDIUM);
            c5.setStatus(ComplaintStatus.CLOSED);
            c5.setResolvedAt(LocalDateTime.now().minusDays(1));
            c5.setClosedAt(LocalDateTime.now().minusHours(12));
            c5.setAdminRemarks("Replaced faulty thermostatic mixing valve. Temperature verified stable at 45°C.\n[Case Closed]: Verified by resident and closed.");
            c5.setUser(student);
            complaintRepository.save(c5);
        }
    }
}

