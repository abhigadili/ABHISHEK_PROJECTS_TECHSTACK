# Claude Code Prompt – Generate a Production-Ready .NET Core Microservices Student Management System

You are an Expert Senior .NET Solution Architect with 15+ years of experience in .NET Core, Microservices, Kafka, MySQL, Clean Architecture, Design Patterns, Enterprise Security, and DevOps.

Generate a COMPLETE enterprise-level .NET 8 (or latest stable .NET) Microservices application.

## Primary Goal

Build a **Student Management System** using **Microservices Architecture** with **Asynchronous Communication (Kafka)**.

The generated project must compile successfully with **ZERO build errors**, **ZERO missing references**, and **ZERO placeholder implementations**.

Generate production-quality code.

---

# Database Requirements

Use MySQL.

Create and use the following databases.

* StudentDotnetDB
* CourseDotnetDB
* EnrollmentDotnetDB
* NotificationDotnetDB

Each microservice must own only its own database.

Never allow one service to directly access another service's database.

Follow Database per Service pattern.

---

# Required Microservices

Generate the following services.

## 1. Student Service

Database:
StudentDotnetDB

Responsibilities

* Student Registration
* Update Student
* Delete Student
* Get Student
* Get All Students
* Student Profile

Owns Student table.

---

## 2. Course Service

Database:
CourseDotnetDB

Responsibilities

* Add Course
* Update Course
* Delete Course
* Get Course
* List Courses

Owns Course table.

---

## 3. Enrollment Service

Database:
EnrollmentDotnetDB

Responsibilities

* Enroll Student
* Cancel Enrollment
* Student Course History
* Enrollment Status

Consumes Kafka events.

---

## 4. Notification Service

Database:
NotificationDotnetDB

Responsibilities

* Email Notifications
* SMS Notifications (Mock)
* Push Notifications (Mock)

Consumes Kafka events.

Stores notification history.

---

# Communication

Use

Async Communication

using

Apache Kafka

No synchronous HTTP communication between services unless absolutely necessary.

Use Event Driven Architecture.

---

# Kafka Events

Generate producers and consumers.

StudentCreated

StudentUpdated

StudentDeleted

CourseCreated

CourseUpdated

CourseDeleted

EnrollmentCreated

EnrollmentCancelled

NotificationRequested

NotificationSent

Generate all event classes.

Generate DTOs.

Generate Kafka Producer.

Generate Kafka Consumer.

Generate Kafka Configuration.

Generate Hosted Background Service.

Generate Retry mechanism.

Generate Dead Letter Queue support.

Generate Logging.

Generate Error Handling.

---

# Required Design Patterns

Use all the following patterns properly.

## Dependency Injection

Use Microsoft Dependency Injection.

Register all services.

Repositories.

Unit of Work.

Kafka Producers.

Kafka Consumers.

Utilities.

Configurations.

---

## Repository Pattern

Generic Repository

Specific Repository

Example

IStudentRepository

ICourseRepository

IEnrollmentRepository

INotificationRepository

---

## Unit of Work Pattern

Generate

IUnitOfWork

UnitOfWork

Support Transactions.

Commit

Rollback

Dispose

---

## Singleton Pattern

Use Singleton where appropriate.

Examples

Logger

Kafka Producer

Application Configuration

Cache Service

Never misuse Singleton.

---

# Architecture

Use Clean Architecture.

Example

Presentation

Application

Domain

Infrastructure

Persistence

Shared

Common

Contracts

Events

Messaging

Configurations

---

# Folder Structure

Each microservice should contain

Controllers

Services

Interfaces

Repositories

UnitOfWork

Entities

DTOs

Requests

Responses

Configurations

Kafka

Consumers

Producers

Events

Mappings

Middlewares

Filters

Exceptions

Logging

Authentication

Authorization

Validators

Helpers

Extensions

Constants

Resources

Models

Program.cs

appsettings.json

Dockerfile

README

---

# Authentication

Implement JWT Authentication.

Generate

Login API

Generate JWT Token

Refresh Token

Access Token

Role Based Authentication

Claims

Identity

Secure Endpoints

Password Hashing

Use BCrypt.

---

# Authorization

Implement

Admin

Student

Faculty

Roles.

Policies.

Permission-based authorization.

---

# Middleware

Generate

Exception Middleware

Logging Middleware

Request Middleware

Response Middleware

JWT Middleware

Correlation ID Middleware

Global Error Handling Middleware

---

# Logging

Use Serilog.

Generate

Console Logging

File Logging

Rolling Logs

Structured Logging

Request Logging

Response Logging

Exception Logging

Kafka Logging

Database Logging (optional abstraction)

---

# CORS

Configure CORS correctly.

Allow Angular.

Allow React.

Allow Next.js.

Allow localhost during development.

Allow configurable origins.

---

# Configuration

Generate strongly typed configuration.

Options Pattern.

Connection Strings.

JWT.

Kafka.

Logging.

CORS.

Application Settings.

---

# Entity Framework Core

Use EF Core.

Use Code First.

Generate

DbContext

Configurations

Fluent API

Migrations

Seed Data

Indexes

Constraints

Relationships

Transactions

---

# MySQL Tables

Generate complete schema.

Student

Course

Enrollment

Notification

AuditLog

RefreshToken

User

Role

Permission

RolePermission

UserRole

Include

Primary Keys

Foreign Keys

Unique Constraints

Indexes

CreatedDate

UpdatedDate

Soft Delete

Audit Fields

Concurrency Tokens

---

# DTOs

Separate DTOs.

Request DTOs.

Response DTOs.

Kafka Event DTOs.

Never expose entities directly.

---

# Mapping

Use AutoMapper.

Generate Profiles.

Mappings.

---

# Validation

Use FluentValidation.

Generate validators.

Student Validation

Course Validation

Enrollment Validation

Notification Validation

Return proper validation responses.

---

# Exception Handling

Global Exception Handler.

Custom Exceptions.

Business Exceptions.

Validation Exceptions.

Database Exceptions.

Kafka Exceptions.

---

# Health Checks

Generate

Health Check Endpoint

Database Health

Kafka Health

Application Health

---

# API Documentation

Generate Swagger.

JWT Support inside Swagger.

Example Requests.

Example Responses.

---

# Testing

Generate

Unit Tests

Integration Tests

Repository Tests

Controller Tests

Service Tests

Kafka Tests (mock)

Authentication Tests

Authorization Tests

Use xUnit.

Use Moq.

Use FluentAssertions.

Generate at least 80% code coverage.

---

# Security

Prevent SQL Injection.

Prevent XSS.

Prevent CSRF where applicable.

Validate Inputs.

Secure Password Storage.

JWT Expiration.

HTTPS Redirection.

Secure Headers.

Secrets Configuration.

---

# API Endpoints

Generate complete CRUD APIs.

Student APIs

Course APIs

Enrollment APIs

Notification APIs

Authentication APIs

Health APIs

Swagger

Versioning

Pagination

Sorting

Filtering

Searching

---

# Pagination

Implement generic pagination.

Page Number

Page Size

Sorting

Filtering

Searching

---

# Auditing

Track

Created By

Created Date

Updated By

Updated Date

Deleted By

Deleted Date

Soft Delete

---

# API Versioning

Implement API Versioning.

v1

Future support for v2.

---

# Docker

Generate Dockerfile for every microservice.

Generate docker-compose.yml containing

MySQL

Kafka

Zookeeper

All Microservices

Networks

Volumes

Health Checks

---

# CI/CD Ready

Generate solution ready for

Azure DevOps

GitHub Actions

Jenkins

Include build configuration.

---

# README

Generate a complete README containing

Architecture

Folder Structure

Setup Steps

Migration Commands

Docker Commands

Kafka Setup

Running Services

Swagger URLs

Database Configuration

Testing Instructions

Troubleshooting

---

# Solution Structure

StudentManagement.sln

StudentService

CourseService

EnrollmentService

NotificationService

Shared Kernel

Common Library

Kafka Library

Contracts

Events

BuildingBlocks

---

# Coding Standards

Follow Microsoft's official coding standards.

Use async/await everywhere.

Use nullable reference types.

Enable analyzers.

Use XML documentation.

Use SOLID principles.

Use DRY.

Use KISS.

Use Clean Code principles.

---

# Deliverables

Generate every source file.

Generate every configuration file.

Generate every project file (.csproj).

Generate every interface.

Generate every implementation.

Generate every entity.

Generate every migration.

Generate every controller.

Generate every middleware.

Generate every service.

Generate every repository.

Generate every Unit of Work.

Generate every Kafka producer.

Generate every Kafka consumer.

Generate every Docker file.

Generate every test.

Generate every configuration.

Generate every SQL migration.

Generate every README.

Do NOT leave TODO comments.

Do NOT skip implementations.

Do NOT generate pseudo code.

Do NOT generate incomplete methods.

Do NOT omit namespaces.

Do NOT produce build errors.

Ensure the solution can be opened in Visual Studio 2022 or later, restored, built, and run successfully with all dependencies properly configured.

