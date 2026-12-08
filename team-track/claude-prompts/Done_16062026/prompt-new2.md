Use the following Claude Code prompt:

Create a comprehensive **.NET Design Patterns & SOLID Principles Mastery PDF Documentation** and save it in the following folder:

`Documents/All_FILES_After_06042026/All-md-files`

### Output Requirements

1. Generate a professionally structured Markdown document first.
2. Convert the Markdown document into a PDF.
3. Save both files:

   * `DotNet-DesignPatterns-SOLID-Mastery-Guide.md`
   * `DotNet-DesignPatterns-SOLID-Mastery-Guide.pdf`

Location:
`Documents/All_FILES_After_06042026/All-md-files`

---

# Objective

I am a complete beginner to Design Patterns and SOLID Principles.

Create a learning guide that starts from absolute basics and gradually progresses to advanced and expert-level topics.

The guide should be sufficient for:

* Self-learning
* Daily reference
* Enterprise application development
* ASP.NET Core development
* Microservices development
* Clean Architecture implementation
* System Design discussions
* Technical interviews
* Senior .NET Developer interviews
* Solution Architect discussions

---

# EXTREMELY IMPORTANT CONTENT RULE

Do NOT provide short explanations.

For EVERY Design Pattern and SOLID Principle explain using the following structure:

## 1. What is it?

Detailed beginner-friendly explanation.

## 2. Why was it introduced?

What problem does it solve?

## 3. Why do we need it?

Business and technical reasons.

## 4. What problem occurs without it?

Show bad code examples.

## 5. How does it work internally?

Internal object interactions.

## 6. When should we use it?

Real-world scenarios.

## 7. When should we NOT use it?

Anti-pattern scenarios.

## 8. Advantages

## 9. Disadvantages

## 10. Step-by-Step Implementation

## 11. Simple Example

Beginner-friendly example.

## 12. Enterprise Example

Real-world ASP.NET Core / Microservices example.

## 13. Best Practices

## 14. Common Mistakes

## 15. Performance Considerations

## 16. Unit Testing Considerations

## 17. Interview Questions

Beginner, Intermediate and Advanced.

## 18. UML Diagram

Provide UML diagrams.

## 19. Internal Flow Diagram

Provide sequence diagrams.

Apply this structure to ALL patterns and principles.

---

# Chapter 1: Introduction to Software Design

Cover:

* What is Software Design
* Why Design Matters
* Code Smells
* Technical Debt
* Maintainability
* Extensibility
* Scalability
* Reusability

Explain with examples.

Include diagrams.

---

# Chapter 2: Object-Oriented Design Fundamentals

Cover:

* Classes
* Objects
* Encapsulation
* Abstraction
* Inheritance
* Polymorphism

Explain:

* Why OOP exists
* Problems OOP solves

Provide examples.

---

# Chapter 3: SOLID Principles Deep Dive

One of the largest chapters.

For EACH principle:

## S - Single Responsibility Principle

Explain:

* What it means
* Bad Example
* Good Example
* Refactoring Example
* Enterprise Example

## O - Open Closed Principle

Same detailed structure.

## L - Liskov Substitution Principle

Same detailed structure.

## I - Interface Segregation Principle

Same detailed structure.

## D - Dependency Inversion Principle

Same detailed structure.

Provide:

* UML diagrams
* Before and After code
* Real-world examples

---

# Chapter 4: Design Pattern Fundamentals

Cover:

* What are Design Patterns
* Why Design Patterns exist
* History of Gang of Four (GoF)
* Pattern Categories

Explain:

* Creational
* Structural
* Behavioral

Provide comparison tables.

---

# Chapter 5: Dependency Injection Pattern

Massive chapter.

Cover:

* Constructor Injection
* Method Injection
* Property Injection

Explain:

* Internal behavior
* ASP.NET Core integration

Examples included.

---

# Chapter 6: Repository Pattern

One of the most important chapters.

Explain:

* What Repository Pattern is
* Why Repository Pattern exists
* Problems it solves

Cover:

* Generic Repository
* Non-Generic Repository

Examples:

* Entity Framework Core
* ASP.NET Core APIs

Explain:

* When to use
* When not to use

Provide:

* Folder structure
* Interfaces
* Implementations

---

# Chapter 7: Unit of Work Pattern

Massive chapter.

Cover:

* What UoW is
* Why it exists
* Transaction management

Examples:

* EF Core
* Multiple repositories

Explain internals.

---

# Chapter 8: Specification Pattern

Cover:

* Query Encapsulation
* Dynamic Filtering

Enterprise examples.

---

# Chapter 9: CQRS Pattern

One of the largest chapters.

Cover:

* Commands
* Queries
* Handlers
* MediatR

Explain:

* Why CQRS exists
* Read vs Write separation

Examples included.

---

# Chapter 10: Mediator Pattern

Cover:

* Request/Response
* Notifications

Examples using MediatR.

---

# Chapter 11: Factory Pattern

Cover:

## Simple Factory

## Factory Method

## Abstract Factory

Explain:

* Differences
* Usage scenarios

Examples included.

---

# Chapter 12: Builder Pattern

Cover:

* Fluent Builder
* Immutable Objects

Examples included.

---

# Chapter 13: Singleton Pattern

Cover:

* Lazy Singleton
* Thread-Safe Singleton

Explain:

* Advantages
* Risks
* DI alternatives

Examples included.

---

# Chapter 14: Prototype Pattern

Cover:

* Shallow Copy
* Deep Copy

Examples included.

---

# Chapter 15: Adapter Pattern

Cover:

* Legacy System Integration

Examples included.

---

# Chapter 16: Facade Pattern

Cover:

* Simplifying Complex Systems

Examples included.

---

# Chapter 17: Decorator Pattern

Massive chapter.

Cover:

* Runtime Behavior Extension

Examples:

* Logging
* Caching

ASP.NET Core examples.

---

# Chapter 18: Proxy Pattern

Cover:

* Protection Proxy
* Remote Proxy
* Virtual Proxy

Examples included.

---

# Chapter 19: Composite Pattern

Cover:

* Tree Structures

Examples included.

---

# Chapter 20: Bridge Pattern

Cover:

* Decoupling Abstraction

Examples included.

---

# Chapter 21: Strategy Pattern

One of the most important chapters.

Cover:

* Runtime Algorithm Selection

Examples:

* Payment Processing
* Discount Calculation

Enterprise examples.

---

# Chapter 22: Observer Pattern

Cover:

* Event Driven Systems

Examples:

* Domain Events
* Notifications

---

# Chapter 23: Command Pattern

Cover:

* Request Encapsulation

Examples included.

---

# Chapter 24: Chain of Responsibility

Cover:

* Request Processing Pipeline

Examples:

* ASP.NET Core Middleware

---

# Chapter 25: State Pattern

Cover:

* Workflow Systems

Examples included.

---

# Chapter 26: Template Method Pattern

Cover:

* Shared Algorithm Skeleton

Examples included.

---

# Chapter 27: Visitor Pattern

Cover:

* Object Structure Traversal

Examples included.

---

# Chapter 28: Microservices Design Patterns

Massive chapter.

Cover:

## API Gateway Pattern

## Service Discovery Pattern

## Sidecar Pattern

## Ambassador Pattern

## Saga Pattern

## CQRS Pattern

## Event Sourcing Pattern

## Outbox Pattern

## Circuit Breaker Pattern

## Retry Pattern

## Bulkhead Pattern

## Strangler Fig Pattern

For each pattern:

* Problem
* Solution
* Architecture
* ASP.NET Core Example

Provide diagrams.

---

# Chapter 29: Domain Driven Design Patterns

Cover:

* Entities
* Value Objects
* Aggregates
* Aggregate Roots
* Repositories
* Domain Services
* Domain Events

Examples included.

---

# Chapter 30: Clean Architecture

Massive chapter.

Cover:

* Domain Layer
* Application Layer
* Infrastructure Layer
* Presentation Layer

Explain:

* Dependency Rule
* Project Structure

Provide complete example.

---

# Chapter 31: Design Patterns with ASP.NET Core

Build complete examples using:

* Repository
* UoW
* CQRS
* Mediator
* Specification
* Factory
* Strategy

Show folder structures.

---

# Chapter 32: Design Patterns with Microservices

Cover:

* Event Driven Architecture
* Kafka Integration
* RabbitMQ Integration

Examples included.

---

# Chapter 33: Refactoring Legacy Code

Cover:

* Identifying Code Smells
* Applying SOLID
* Applying Patterns

Before and after examples.

---

# Chapter 34: Real-World Enterprise Project

Build a complete enterprise solution.

Include:

* Clean Architecture
* CQRS
* MediatR
* Repository
* UoW
* Strategy
* Factory
* Specification

Provide:

* Folder Structure
* Project Structure
* Flow Diagrams

---

# Chapter 35: Design Patterns Interview Preparation

Create:

## Beginner Questions

100 Questions + Answers

## Intermediate Questions

100 Questions + Answers

## Advanced Questions

100 Questions + Answers

Total:

300 Design Pattern Interview Questions.

Cover:

* SOLID
* Repository
* Unit Of Work
* CQRS
* Mediator
* Factory
* Strategy
* Singleton
* Clean Architecture
* DDD
* Microservices Patterns

---

# Chapter 36: Expert Roadmap

Provide:

## 30-Day Plan

## 60-Day Plan

## 90-Day Plan

## 6-Month Plan

## 1-Year Plan

Explain:

* What to learn
* What projects to build
* What patterns to practice
* Interview preparation strategy

---

# ADDITIONAL REQUIREMENTS

Include:

* Table of Contents
* Chapter Summaries
* UML Class Diagrams
* Sequence Diagrams
* Architecture Diagrams
* Mermaid Diagrams
* Pattern Comparison Tables
* SOLID Cheat Sheet
* Design Pattern Cheat Sheet
* Clean Architecture Cheat Sheet
* DDD Cheat Sheet
* CQRS Cheat Sheet
* Microservices Pattern Cheat Sheet
* Best Practices
* Common Mistakes
* Anti-Patterns
* Refactoring Examples
* Unit Testing Examples
* Performance Recommendations
* Security Recommendations
* Production Recommendations
* Important Interview Notes

---

# CODE REQUIREMENTS

Use:

* .NET 9
* C# 13/14 features where applicable
* ASP.NET Core latest version
* Entity Framework Core latest version

For every pattern provide:

* Console Example
* ASP.NET Core Example
* Enterprise Example
* Unit Test Example

Include complete source code snippets and folder structures.

---

# FINAL EXPECTATION

The final PDF should be detailed enough that a beginner can learn SOLID Principles and Design Patterns from scratch and progress toward:

* Senior .NET Developer
* Technical Lead
* Software Architect
* Solution Architect

while serving as a long-term professional reference manual and interview preparation guide.

Focus especially on the most commonly used .NET patterns:

* SOLID Principles
* Dependency Injection
* Repository Pattern
* Unit of Work Pattern
* Specification Pattern
* CQRS
* Mediator
* Factory
* Strategy
* Decorator
* Observer
* Clean Architecture
* DDD Patterns
* Microservices Patterns

Explain every concept in simple language first, then gradually move to enterprise-level implementation details.

