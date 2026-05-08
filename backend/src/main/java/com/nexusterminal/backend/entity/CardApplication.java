package com.nexusterminal.backend.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "card_applications")
public class CardApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String firstName;
    private String middleName;
    private String lastName;
    private String dob;
    private String gender;
    private String homeAddress;
    private String phoneNumber;
    private String panId;
    private String aadharId;
    private String emailId;
    private String accountNumber;
    
    private String cardType; // DEBIT or CREDIT
    private String cardVariant; // Visa, MasterCard, RuPay OR Rewards, Cashback, Travel
    
    // For CREDIT
    private String employmentDetails;
    private String salary;
    private String cibilScore;

    @Enumerated(EnumType.STRING)
    private AppStatus status = AppStatus.PENDING;

    public enum AppStatus { PENDING, APPROVED, REJECTED }

    public CardApplication() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getMiddleName() { return middleName; }
    public void setMiddleName(String middleName) { this.middleName = middleName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getDob() { return dob; }
    public void setDob(String dob) { this.dob = dob; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getHomeAddress() { return homeAddress; }
    public void setHomeAddress(String homeAddress) { this.homeAddress = homeAddress; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getPanId() { return panId; }
    public void setPanId(String panId) { this.panId = panId; }
    public String getAadharId() { return aadharId; }
    public void setAadharId(String aadharId) { this.aadharId = aadharId; }
    public String getEmailId() { return emailId; }
    public void setEmailId(String emailId) { this.emailId = emailId; }
    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }
    public String getCardType() { return cardType; }
    public void setCardType(String cardType) { this.cardType = cardType; }
    public String getCardVariant() { return cardVariant; }
    public void setCardVariant(String cardVariant) { this.cardVariant = cardVariant; }
    public String getEmploymentDetails() { return employmentDetails; }
    public void setEmploymentDetails(String employmentDetails) { this.employmentDetails = employmentDetails; }
    public String getSalary() { return salary; }
    public void setSalary(String salary) { this.salary = salary; }
    public String getCibilScore() { return cibilScore; }
    public void setCibilScore(String cibilScore) { this.cibilScore = cibilScore; }
    public AppStatus getStatus() { return status; }
    public void setStatus(AppStatus status) { this.status = status; }
}
