// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract OrganDonation {
    struct DonorRecord {
        address donorAddress;
        string name;
        string bloodGroup;
        uint256 age;
        bool isRegistered;
        bool isApproved;
        uint256 registrationTime;
    }

    struct PatientRecord {
        address patientAddress;
        string name;
        string bloodGroup;
        string organNeeded;
        uint256 age;
        string urgencyLevel; // normal, urgent, critical
        bool isRegistered;
        uint256 registrationTime;
    }

    struct OrganDonationRecord {
        uint256 id;
        address donorAddress;
        string organType;
        string status; // pending, approved, rejected, matched, transplanted
        address approvedBy; // Hospital address
        uint256 donationTime;
        uint256 approvalTime;
    }

    struct TransplantationRecord {
        uint256 id;
        address donorAddress;
        address patientAddress;
        address hospitalAddress;
        string organType;
        string status; // scheduled, in_progress, completed, cancelled
        uint256 transplantationTime;
        uint256 completionTime;
    }

    mapping(address => DonorRecord) public donors;
    mapping(address => PatientRecord) public patients;
    mapping(address => bool) public hospitals;
    mapping(uint256 => OrganDonationRecord) public donations;
    mapping(uint256 => TransplantationRecord) public transplantations;
    mapping(address => uint256[]) public donorDonations; // donor address => donation IDs
    mapping(address => uint256[]) public patientTransplants; // patient address => transplant IDs

    uint256 public donationCount;
    uint256 public transplantationCount;
    address public admin;

    event HospitalRegistered(address indexed hospitalAddress, uint256 timestamp);
    event DonorRegistered(address indexed donorAddress, string name, string bloodGroup, uint256 timestamp);
    event PatientRegistered(address indexed patientAddress, string name, string organNeeded, uint256 timestamp);
    event OrganDonated(uint256 indexed donationId, address indexed donorAddress, string organType, uint256 timestamp);
    event DonationApproved(uint256 indexed donationId, address indexed hospitalAddress, uint256 timestamp);
    event DonationRejected(uint256 indexed donationId, address indexed hospitalAddress, uint256 timestamp);
    event OrganMatched(uint256 indexed transplantId, address indexed donorAddress, address indexed patientAddress, string organType, uint256 timestamp);
    event TransplantationRecorded(uint256 indexed transplantId, address indexed hospitalAddress, string status, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    modifier onlyHospital() {
        require(hospitals[msg.sender], "Only registered hospitals can call this function");
        _;
    }

    modifier onlyDonor() {
        require(donors[msg.sender].isRegistered, "Only registered donors can call this function");
        _;
    }

    modifier onlyPatient() {
        require(patients[msg.sender].isRegistered, "Only registered patients can call this function");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // Hospital Management
    function registerHospital(address _hospitalAddress) public onlyAdmin {
        require(!hospitals[_hospitalAddress], "Hospital already registered");
        hospitals[_hospitalAddress] = true;
        emit HospitalRegistered(_hospitalAddress, block.timestamp);
    }

    function isHospitalRegistered(address _hospitalAddress) public view returns (bool) {
        return hospitals[_hospitalAddress];
    }

    // Donor Management
    function registerDonor(
        string memory _name,
        string memory _bloodGroup,
        uint256 _age
    ) public {
        require(!donors[msg.sender].isRegistered, "Donor already registered");
        
        donors[msg.sender] = DonorRecord({
            donorAddress: msg.sender,
            name: _name,
            bloodGroup: _bloodGroup,
            age: _age,
            isRegistered: true,
            isApproved: false,
            registrationTime: block.timestamp
        });

        emit DonorRegistered(msg.sender, _name, _bloodGroup, block.timestamp);
    }

    function approveDonor(address _donorAddress) public onlyHospital {
        require(donors[_donorAddress].isRegistered, "Donor not registered");
        donors[_donorAddress].isApproved = true;
    }

    // Patient Management
    function registerPatient(
        string memory _name,
        string memory _bloodGroup,
        string memory _organNeeded,
        uint256 _age,
        string memory _urgencyLevel
    ) public {
        require(!patients[msg.sender].isRegistered, "Patient already registered");
        
        patients[msg.sender] = PatientRecord({
            patientAddress: msg.sender,
            name: _name,
            bloodGroup: _bloodGroup,
            organNeeded: _organNeeded,
            age: _age,
            urgencyLevel: _urgencyLevel,
            isRegistered: true,
            registrationTime: block.timestamp
        });

        emit PatientRegistered(msg.sender, _name, _organNeeded, block.timestamp);
    }

    // Organ Donation Management
    function recordDonation(string memory _organType) public onlyDonor returns (uint256) {
        require(donors[msg.sender].isApproved, "Donor not approved by hospital");
        
        donationCount++;
        uint256 donationId = donationCount;
        
        donations[donationId] = OrganDonationRecord({
            id: donationId,
            donorAddress: msg.sender,
            organType: _organType,
            status: "pending",
            approvedBy: address(0),
            donationTime: block.timestamp,
            approvalTime: 0
        });

        donorDonations[msg.sender].push(donationId);

        emit OrganDonated(donationId, msg.sender, _organType, block.timestamp);
        return donationId;
    }

    function approveDonation(uint256 _donationId) public onlyHospital {
        require(donations[_donationId].id != 0, "Donation does not exist");
        require(
            keccak256(bytes(donations[_donationId].status)) == keccak256(bytes("pending")),
            "Donation already processed"
        );
        
        donations[_donationId].status = "approved";
        donations[_donationId].approvedBy = msg.sender;
        donations[_donationId].approvalTime = block.timestamp;

        emit DonationApproved(_donationId, msg.sender, block.timestamp);
    }

    function rejectDonation(uint256 _donationId) public onlyHospital {
        require(donations[_donationId].id != 0, "Donation does not exist");
        require(
            keccak256(bytes(donations[_donationId].status)) == keccak256(bytes("pending")),
            "Donation already processed"
        );
        
        donations[_donationId].status = "rejected";
        donations[_donationId].approvedBy = msg.sender;
        donations[_donationId].approvalTime = block.timestamp;

        emit DonationRejected(_donationId, msg.sender, block.timestamp);
    }

    // Transplantation Management
    function recordTransplantation(
        uint256 _donationId,
        address _patientAddress,
        string memory _organType
    ) public onlyHospital returns (uint256) {
        require(donations[_donationId].id != 0, "Donation does not exist");
        require(
            keccak256(bytes(donations[_donationId].status)) == keccak256(bytes("approved")),
            "Donation not approved"
        );
        require(patients[_patientAddress].isRegistered, "Patient not registered");
        
        transplantationCount++;
        uint256 transplantId = transplantationCount;
        
        transplantations[transplantId] = TransplantationRecord({
            id: transplantId,
            donorAddress: donations[_donationId].donorAddress,
            patientAddress: _patientAddress,
            hospitalAddress: msg.sender,
            organType: _organType,
            status: "scheduled",
            transplantationTime: block.timestamp,
            completionTime: 0
        });

        // Update donation status
        donations[_donationId].status = "matched";

        patientTransplants[_patientAddress].push(transplantId);

        emit OrganMatched(
            transplantId,
            donations[_donationId].donorAddress,
            _patientAddress,
            _organType,
            block.timestamp
        );

        return transplantId;
    }

    function updateTransplantationStatus(
        uint256 _transplantId,
        string memory _status
    ) public onlyHospital {
        require(transplantations[_transplantId].id != 0, "Transplantation does not exist");
        require(
            transplantations[_transplantId].hospitalAddress == msg.sender,
            "Only the hospital that created this transplantation can update it"
        );
        
        transplantations[_transplantId].status = _status;
        
        if (
            keccak256(bytes(_status)) == keccak256(bytes("completed")) ||
            keccak256(bytes(_status)) == keccak256(bytes("cancelled"))
        ) {
            transplantations[_transplantId].completionTime = block.timestamp;
        }

        emit TransplantationRecorded(_transplantId, msg.sender, _status, block.timestamp);
    }

    // View Functions
    function getDonorRecord(address _donorAddress) public view returns (
        string memory name,
        string memory bloodGroup,
        uint256 age,
        bool isRegistered,
        bool isApproved,
        uint256 registrationTime
    ) {
        DonorRecord memory donor = donors[_donorAddress];
        return (
            donor.name,
            donor.bloodGroup,
            donor.age,
            donor.isRegistered,
            donor.isApproved,
            donor.registrationTime
        );
    }

    function getPatientRecord(address _patientAddress) public view returns (
        string memory name,
        string memory bloodGroup,
        string memory organNeeded,
        uint256 age,
        string memory urgencyLevel,
        bool isRegistered,
        uint256 registrationTime
    ) {
        PatientRecord memory patient = patients[_patientAddress];
        return (
            patient.name,
            patient.bloodGroup,
            patient.organNeeded,
            patient.age,
            patient.urgencyLevel,
            patient.isRegistered,
            patient.registrationTime
        );
    }

    function getDonationRecord(uint256 _donationId) public view returns (
        address donorAddress,
        string memory organType,
        string memory status,
        address approvedBy,
        uint256 donationTime,
        uint256 approvalTime
    ) {
        OrganDonationRecord memory donation = donations[_donationId];
        return (
            donation.donorAddress,
            donation.organType,
            donation.status,
            donation.approvedBy,
            donation.donationTime,
            donation.approvalTime
        );
    }

    function getTransplantationRecord(uint256 _transplantId) public view returns (
        address donorAddress,
        address patientAddress,
        address hospitalAddress,
        string memory organType,
        string memory status,
        uint256 transplantationTime,
        uint256 completionTime
    ) {
        TransplantationRecord memory transplant = transplantations[_transplantId];
        return (
            transplant.donorAddress,
            transplant.patientAddress,
            transplant.hospitalAddress,
            transplant.organType,
            transplant.status,
            transplant.transplantationTime,
            transplant.completionTime
        );
    }

    function getDonorDonations(address _donorAddress) public view returns (uint256[] memory) {
        return donorDonations[_donorAddress];
    }

    function getPatientTransplants(address _patientAddress) public view returns (uint256[] memory) {
        return patientTransplants[_patientAddress];
    }
}
