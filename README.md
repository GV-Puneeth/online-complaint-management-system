# Online Complaint Management System (ComplaintHut)

A full-stack grievance and maintenance management platform designed for universities, colleges, student hostels, and gated residential apartment complexes. Built using **Java Spring Boot 3**, **Spring Data JPA**, **MySQL**, and a responsive modern frontend with **HTML5, CSS3, and JavaScript**.

---

## Color Palette & Theme
- **Soft Mint White** (`#f2f9f4`): Fresh, airy light green canvas background
- **Pure Crisp White** (`#ffffff`): Clean card surfaces, sidebar, and tables with subtle mint borders (`#d1e9d8`)
- **Emerald Green** (`#16a34a`): Primary action buttons, interactive accents, and icons
- **Deep Forest Green** (`#143d27`): High-contrast headers, active sidebar navigation, and typography

---

## System Architecture & Features

### 1. Authentication & Roles
- **BCrypt Password Hashing**: Passwords stored securely using standard salt/hash rounds.
- **Role-Based Workflows**:
  - `USER`: Resident / student lodging complaints, tracking live status, and viewing staff notes.
  - `ADMIN`: Hostel warden / estate maintenance manager triaging issues, setting urgency, assigning contractors, and marking resolution notes.
- **Pre-configured Demo Accounts**:
  - **Admin**: `admin@campus.edu` / `admin123`
  - **Resident (Student)**: `alex@campus.edu` / `student123`
  - **Resident 2**: `priya@campus.edu` / `resident123`

### 2. Core Entities
- **User**: `id`, `fullName`, `email` (unique), `passwordHash`, `role` (`USER`, `ADMIN`), `roomOrFlatNumber`, `createdAt`.
- **Complaint**:
  - `id`: Auto-generated unique tracking ID
  - `title`: Summary of problem
  - `description`: Detailed issue report
  - `category`: `WATER_SUPPLY`, `ELECTRICITY`, `CLEANLINESS`, `INTERNET`, `HOSTEL_MAINTENANCE`, `OTHER`
  - `priority`: `LOW`, `MEDIUM` (default), `HIGH`, `URGENT`
  - `status`: `OPEN` (default), `IN_PROGRESS`, `RESOLVED`, `CLOSED`
  - `adminRemarks`: Diagnostic updates and resolution remarks
  - `user`: ManyToOne association linking resident and room details
  - `createdAt`, `updatedAt`, `resolvedAt`, `closedAt`: Lifecycle timestamps (Day, Month, Year, Time)
- **PDF Reports**: Automated client-side PDF generation for resident registration slips and admin work completion certificates.

---

## Repository Structure

```
.
├── pom.xml                                    # Maven configuration & dependencies
├── Dockerfile                                 # Multi-stage container build
├── docker-compose.yml                         # Local full-stack stack (MySQL + App)
├── README.md                                  # Setup and usage guide
├── .gitignore                                 # Git ignore patterns
└── src
    ├── main
    │   ├── java/com/complaint/system
    │   │   ├── ComplaintManagementApplication.java  # Main entry point
    │   │   ├── config
    │   │   │   ├── SecurityConfig.java              # BCrypt & CORS security filter chain
    │   │   │   └── DataInitializer.java            # Automatic seed data for demo accounts
    │   │   ├── controller
    │   │   │   ├── AuthController.java              # Registration & Login endpoints
    │   │   │   └── ComplaintController.java         # Complaint CRUD, triage & resolve APIs
    │   │   ├── dto
    │   │   │   ├── AuthResponse.java
    │   │   │   ├── CreateComplaintRequest.java
    │   │   │   ├── DashboardStatsResponse.java
    │   │   │   ├── LoginRequest.java
    │   │   │   ├── RegisterRequest.java
    │   │   │   ├── ResolveComplaintRequest.java
    │   │   │   └── TriageComplaintRequest.java
    │   │   ├── exception
    │   │   │   ├── BadRequestException.java
    │   │   │   ├── GlobalExceptionHandler.java      # Unified JSON error handler
    │   │   │   └── ResourceNotFoundException.java
    │   │   ├── model
    │   │   │   ├── Complaint.java
    │   │   │   ├── ComplaintCategory.java
    │   │   │   ├── ComplaintPriority.java
    │   │   │   ├── ComplaintStatus.java
    │   │   │   ├── Role.java
    │   │   │   └── User.java
    │   │   ├── repository
    │   │   │   ├── ComplaintRepository.java
    │   │   │   └── UserRepository.java
    │   │   └── service
    │   │       ├── AuthService.java
    │   │       └── ComplaintService.java
    │   └── resources
    │       ├── application.properties               # MySQL config with ENV fallbacks
    │       ├── schema.sql                           # DDL schema definition
    │       ├── data.sql                             # DML initial seed data
    │       └── static                               # Web frontend served at root (/)
    │           ├── index.html                       # Responsive Single Page Interface
    │           ├── css/styles.css                   # Custom theme and styling
    │           └── js/app.js                        # Dynamic UI & REST client logic
    └── test
        ├── java/com/complaint/system
        │   └── ComplaintServiceTest.java            # JUnit 5 & Mockito test suite
        └── resources
            └── application.properties               # In-memory H2 config for CI builds
```

---

## REST API Reference

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new resident account (`USER` role) | Public |
| `POST` | `/api/auth/login` | Authenticate user/admin, verify BCrypt hash | Public |
| `POST` | `/api/complaints` | Lodge a complaint (default: `OPEN`, `MEDIUM`) | Resident |
| `GET` | `/api/complaints/user/{userId}` | Get personal complaint history | Resident |
| `GET` | `/api/complaints/{id}` | Inspect details for a single complaint | Resident / Admin |
| `GET` | `/api/complaints` | List all complaints (`?status=...&category=...`) | Admin |
| `PATCH` | `/api/complaints/{id}/triage` | Update category, priority, status, or remarks | Admin |
| `PATCH` | `/api/complaints/{id}/resolve` | Mark as `RESOLVED` with resolution notes | Admin |
| `PATCH` | `/api/complaints/{id}/close` | Mark as `CLOSED` and archive case | Resident / Admin |
| `GET` | `/api/complaints/stats` | Aggregated metrics for admin stat cards | Admin |
| `GET` | `/actuator/health` | Application & database readiness probe | Public |
| `GET` | `/actuator/prometheus` | Prometheus metrics scraping endpoint | Monitoring |

---

## Running the Application

### Option A: Local Development with Maven & MySQL

1. **Start MySQL** (Ensure a local MySQL instance is running on port 3306 or configure environment variables):
   ```bash
   export DB_HOST=localhost
   export DB_PORT=3306
   export DB_NAME=complaint_db
   export DB_USER=root
   export DB_PASSWORD=your_password
   ```

2. **Run Tests**:
   ```bash
   mvn clean test
   ```

3. **Build the Executable JAR**:
   ```bash
   mvn clean test package
   ```

4. **Launch the Application in the local**:
   ```bash
   java -jar target/complaint-management-system-1.0.0.jar
   # or via Spring Boot plugin:
   mvn spring-boot:run
   ```

5. **Access the Web Portal**:
   Open [http://localhost:8080](http://localhost:8080) in your browser.

---

### Option B: Run via Docker Compose

Run the entire full-stack system (MySQL + Spring Boot App + Prometheus + Grafana) with a single command:
```bash
docker compose up --build
```
- **ComplaintHut Web Portal**: [http://localhost:8080](http://localhost:8080)
- **Prometheus Metrics & Alerts**: [http://localhost:9090](http://localhost:9090)
- **Grafana Dashboards & Alerting**: [http://localhost:3000](http://localhost:3000) (Login: `admin` / `admin`)

---

## Monitoring & Live Alerting Demo

Pre-configured monitoring rules are located in `monitoring/`:
- `monitoring/prometheus/prometheus.yml` & `monitoring/prometheus/alert-rules.yml`: Scrapes `/actuator/prometheus` every `5s` and evaluates down/error/traffic rules.
- `monitoring/grafana/provisioning/`: Auto-provisions the Prometheus datasource, the **ComplaintHut - DevOps & API Monitoring** dashboard, and 3 Grafana alert rules:
  1. **ComplaintHut Application Down** (`up == 0` for `10s`)
  2. **High 4xx/5xx API Error Rate** (`> 0.5 req/s`)
  3. **High Request Traffic Spike** (`> 2 req/s` on `/api/complaints`)

