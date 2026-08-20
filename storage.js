/**
 * Digital Certificate Verification System - Storage Module
 * Manages demo certificates, verification logs, and localStorage persistence.
 */

const STORAGE_KEYS = {
    CERTIFICATES: 'digitalcert_certificates',
    VERIFICATION_LOGS: 'digitalcert_logs',
    THEME: 'digitalcert_theme',
    USER: 'digitalcert_user',
    ORG_PROFILE: 'digitalcert_org_profile'
};

// Initial pre-populated sample certificates
const DEFAULT_CERTIFICATES = [
    {
        id: 'CERT-2026-001245',
        recipientName: 'Vignesh M',
        recipientEmail: 'vignesh@example.com',
        courseName: 'Cloud Computing Fundamentals',
        certificateType: 'Professional Certification',
        organization: 'ABC Institute of Technology',
        issueDate: '2026-01-15',
        expiryDate: '2029-01-15',
        status: 'Verified', // Verified, Revoked, Pending
        issuerName: 'Dr. Aris Thorne',
        issuerId: 'ISS-8842',
        skills: 'AWS, Cloud Architecture, Serverless, Microservices, IAM Security',
        description: 'Demonstrated mastery in cloud computing concepts, virtualization, serverless computing, and cloud security architecture.',
        hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001245'
    },
    {
        id: 'CERT-2026-001246',
        recipientName: 'Sarah Jenkins',
        recipientEmail: 'sarah.j@example.com',
        courseName: 'Advanced AWS Solutions Architecture',
        certificateType: 'Mastery Certificate',
        organization: 'Cloud Academy Global',
        issueDate: '2026-02-01',
        expiryDate: '2029-02-01',
        status: 'Verified',
        issuerName: 'Elena Rostova',
        issuerId: 'ISS-9910',
        skills: 'AWS S3, EC2, Lambda, CloudFront, VPC Routing',
        description: 'Successfully architected scalable fault-tolerant distributed web applications on Amazon Web Services.',
        hash: '7d8b5c92131e5d8b74681f2162b71ef739097e1a3b86027a4d25fa0a2026c42a',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001246'
    },
    {
        id: 'CERT-2026-001247',
        recipientName: 'Alex Rivera',
        recipientEmail: 'arivera@dev.io',
        courseName: 'Kubernetes & Docker Containerization',
        certificateType: 'Technical Badge',
        organization: 'Cloud Native Computing Foundation',
        issueDate: '2026-02-10',
        expiryDate: '2028-02-10',
        status: 'Verified',
        issuerName: 'Marcus Vance',
        issuerId: 'ISS-4432',
        skills: 'Kubernetes, Docker, Helm, CI/CD Pipelines',
        description: 'Certified in container orchestration, pod auto-scaling, ingress controllers, and cloud-native deployments.',
        hash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001247'
    },
    {
        id: 'CERT-2026-001248',
        recipientName: 'David Chen',
        recipientEmail: 'david.c@techcorp.org',
        courseName: 'Cybersecurity & Cloud Data Protection',
        certificateType: 'Professional Certification',
        organization: 'Cyber Trust Institute',
        issueDate: '2026-02-20',
        expiryDate: '2029-02-20',
        status: 'Verified',
        issuerName: 'Dr. Aris Thorne',
        issuerId: 'ISS-8842',
        skills: 'Cryptography, Zero Trust, SSL/TLS, OAuth 2.0, Cloud Shield',
        description: 'Passed comprehensive evaluation on data encryption at rest and in transit, cloud compliance, and threat mitigation.',
        hash: '3a7a42171120f28e217036e4f3a763ed037d2f70356c3eb6d4b29b9e67c87c08',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001248'
    },
    {
        id: 'CERT-2026-001249',
        recipientName: 'Emily Watson',
        recipientEmail: 'emily.w@designlabs.com',
        courseName: 'Full Stack Cloud Web Development',
        certificateType: 'Diploma of Completion',
        organization: 'ABC Institute of Technology',
        issueDate: '2026-03-04',
        expiryDate: 'Lifetime',
        status: 'Pending',
        issuerName: 'Prof. Michael Brooks',
        issuerId: 'ISS-7721',
        skills: 'React, Node.js, Express, REST APIs, Cloud Database',
        description: 'Completed 200+ hours of full stack software engineering and cloud deployment coursework.',
        hash: 'b10a8db164e0754105b7a99be72e3fe5ff0b4119d8469a9e6922d99c43d922e7',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001249'
    },
    {
        id: 'CERT-2026-009999',
        recipientName: 'Michael Brown (Unauthorized Copy)',
        recipientEmail: 'mbrown@suspicious.net',
        courseName: 'Cloud Security Engineer (Revoked Test)',
        certificateType: 'Professional Certification',
        organization: 'Global Security Board',
        issueDate: '2025-11-10',
        expiryDate: '2026-01-10',
        status: 'Revoked',
        revokedReason: 'Certificate compromised and issued with invalid academic credentials.',
        revokedDate: '2026-01-12',
        revokedBy: 'Admin Security Team',
        issuerName: 'Compliance Board',
        issuerId: 'ISS-0001',
        skills: 'N/A',
        description: 'This certificate has been formally revoked due to policy violation and compliance failure.',
        hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-009999'
    },
    {
        id: 'CERT-2026-001250',
        recipientName: 'Priya Sharma',
        recipientEmail: 'priya.sharma@cloudtech.in',
        courseName: 'Azure DevOps Architecture & Infrastructure',
        certificateType: 'Mastery Certificate',
        organization: 'Microsoft Cloud Alliance Partner',
        issueDate: '2026-03-10',
        expiryDate: '2029-03-10',
        status: 'Verified',
        issuerName: 'Rajiv Malhotra',
        issuerId: 'ISS-3390',
        skills: 'Azure DevOps, ARM Templates, CI/CD, Terraform',
        description: 'Demonstrated proficiency in building enterprise cloud delivery pipelines using Azure Cloud Infrastructure.',
        hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001250'
    },
    {
        id: 'CERT-2026-001251',
        recipientName: 'James Wilson',
        recipientEmail: 'jwilson@enterprisecore.com',
        courseName: 'Google Cloud Platform (GCP) Data Engineering',
        certificateType: 'Professional Certification',
        organization: 'Cloud Academy Global',
        issueDate: '2026-03-15',
        expiryDate: '2029-03-15',
        status: 'Verified',
        issuerName: 'Elena Rostova',
        issuerId: 'ISS-9910',
        skills: 'BigQuery, Dataflow, Pub/Sub, Cloud Storage',
        description: 'Certified data architect capable of processing large scale telemetry and real-time cloud data pipelines.',
        hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        qrUrl: 'https://digitalcert.cloud/verify.html?id=CERT-2026-001251'
    }
];

// Initial pre-populated verification logs
const DEFAULT_LOGS = [
    { id: 'LOG-1001', certId: 'CERT-2026-001245', verifiedBy: 'Recruiter @ TechCorp', date: '2026-03-18 14:22:10', ip: '192.168.1.45 (Bangalore, IN)', status: 'Verified' },
    { id: 'LOG-1002', certId: 'CERT-2026-001246', verifiedBy: 'HR Verification Portal', date: '2026-03-18 12:05:44', ip: '104.28.19.112 (New York, US)', status: 'Verified' },
    { id: 'LOG-1003', certId: 'CERT-2026-009999', verifiedBy: 'Background Check Agency', date: '2026-03-17 09:14:30', ip: '172.56.21.90 (London, UK)', status: 'Revoked' },
    { id: 'LOG-1004', certId: 'CERT-2026-001247', verifiedBy: 'Public QR Scanner', date: '2026-03-16 18:40:12', ip: '49.37.182.10 (Mumbai, IN)', status: 'Verified' },
    { id: 'LOG-1005', certId: 'CERT-2026-001248', verifiedBy: 'Self Check', date: '2026-03-15 11:30:00', ip: '115.99.20.14 (Chennai, IN)', status: 'Verified' }
];

const Storage = {
    // Initialize storage if empty
    init() {
        if (!localStorage.getItem(STORAGE_KEYS.CERTIFICATES)) {
            localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(DEFAULT_CERTIFICATES));
        }
        if (!localStorage.getItem(STORAGE_KEYS.VERIFICATION_LOGS)) {
            localStorage.setItem(STORAGE_KEYS.VERIFICATION_LOGS, JSON.stringify(DEFAULT_LOGS));
        }
    },

    // Get all certificates
    getCertificates() {
        this.init();
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.CERTIFICATES)) || DEFAULT_CERTIFICATES;
        } catch (e) {
            return DEFAULT_CERTIFICATES;
        }
    },

    // Get certificate by ID
    getCertificateById(id) {
        if (!id) return null;
        const certs = this.getCertificates();
        const cleanId = id.trim().toUpperCase();
        return certs.find(c => c.id.toUpperCase() === cleanId) || null;
    },

    // Save a new certificate
    saveCertificate(certData) {
        const certs = this.getCertificates();
        // Check if ID already exists
        const existingIndex = certs.findIndex(c => c.id === certData.id);
        if (existingIndex >= 0) {
            certs[existingIndex] = { ...certs[existingIndex], ...certData };
        } else {
            certs.unshift(certData); // Put latest on top
        }
        localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
        return certData;
    },

    // Revoke certificate
    revokeCertificate(id, reason, revokedBy = 'Admin') {
        const certs = this.getCertificates();
        const cert = certs.find(c => c.id.toUpperCase() === id.trim().toUpperCase());
        if (cert) {
            cert.status = 'Revoked';
            cert.revokedReason = reason || 'Revoked by institution authority.';
            cert.revokedDate = new Date().toISOString().split('T')[0];
            cert.revokedBy = revokedBy;
            localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
            
            // Add log
            this.addVerificationLog(cert.id, 'Revocation Action', 'Revoked');
            return true;
        }
        return false;
    },

    // Get verification logs
    getVerificationLogs() {
        this.init();
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.VERIFICATION_LOGS)) || DEFAULT_LOGS;
        } catch (e) {
            return DEFAULT_LOGS;
        }
    },

    // Add a verification log
    addVerificationLog(certId, verifiedBy = 'Public Search', status = 'Verified') {
        const logs = this.getVerificationLogs();
        const newLog = {
            id: 'LOG-' + Math.floor(1000 + Math.random() * 9000),
            certId: certId,
            verifiedBy: verifiedBy,
            date: new Date().toISOString().replace('T', ' ').substring(0, 19),
            ip: '192.168.1.' + Math.floor(Math.random() * 200 + 10) + ' (Cloud API Node)',
            status: status
        };
        logs.unshift(newLog);
        // Keep max 50 logs
        if (logs.length > 50) logs.pop();
        localStorage.setItem(STORAGE_KEYS.VERIFICATION_LOGS, JSON.stringify(logs));
        return newLog;
    },

    // Reset database back to default sample state
    resetToDefault() {
        localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(DEFAULT_CERTIFICATES));
        localStorage.setItem(STORAGE_KEYS.VERIFICATION_LOGS, JSON.stringify(DEFAULT_LOGS));
    }
};

// Initialize right away on script load
Storage.init();
