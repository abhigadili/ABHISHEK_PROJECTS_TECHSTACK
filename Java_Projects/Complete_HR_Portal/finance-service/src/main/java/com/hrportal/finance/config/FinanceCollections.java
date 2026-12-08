package com.hrportal.finance.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.hrportal.common.records.CollectionDef;
import com.hrportal.common.records.RecordCollections;

/** Declarative collection catalogue (access rules + status workflows) of hr-finance-service. */
@Component
public class FinanceCollections implements RecordCollections {
    @Override
    public List<CollectionDef> collections() {
        List<CollectionDef> d = new ArrayList<>();
        d.add(CollectionDef.of("expenses", "claims", "Expense claims", "EXP", "DRAFT", "DRAFT", "SUBMITTED", "MANAGER_APPROVED", "FINANCE_APPROVED", "REIMBURSED", "REJECTED", "CANCELLED").manage("FINANCE_ADMIN").viewAll("HR_ADMIN", "HR_EXECUTIVE").selfCreate().managerApproval().ownerEditIn("DRAFT")
                .transition("DRAFT", "SUBMITTED", "OWNER")
                .transition("SUBMITTED", "MANAGER_APPROVED", "ASSIGNEE", "MANAGER")
                .transition("SUBMITTED", "REJECTED", "ASSIGNEE", "MANAGER")
                .transition("MANAGER_APPROVED", "FINANCE_APPROVED")
                .transition("MANAGER_APPROVED", "REJECTED")
                .transition("FINANCE_APPROVED", "REIMBURSED")
                .transition("FINANCE_APPROVED", "REJECTED")
                .transition("DRAFT", "CANCELLED", "OWNER")
                .transition("SUBMITTED", "CANCELLED", "OWNER")
                .transition("REJECTED", "DRAFT", "OWNER"));
        d.add(CollectionDef.of("expenses", "policies", "Expense policies", "POL", "ACTIVE", "ACTIVE", "INACTIVE").manage("FINANCE_ADMIN", "HR_ADMIN").publicRead()
                .transition("ACTIVE", "INACTIVE")
                .transition("INACTIVE", "ACTIVE"));
        d.add(CollectionDef.of("benefits", "plans", "Benefit plans", "BEN", "ACTIVE", "ACTIVE", "INACTIVE").manage("HR_ADMIN", "HR_EXECUTIVE").publicRead().publicWhen("ACTIVE")
                .transition("ACTIVE", "INACTIVE")
                .transition("INACTIVE", "ACTIVE"));
        d.add(CollectionDef.of("benefits", "insurance-policies", "Insurance policies", "INS", "ACTIVE", "ACTIVE", "RENEWAL_DUE", "EXPIRED").manage("HR_ADMIN", "HR_EXECUTIVE").ownerReadOnly()
                .transition("ACTIVE", "RENEWAL_DUE")
                .transition("RENEWAL_DUE", "ACTIVE")
                .transition("*", "EXPIRED"));
        d.add(CollectionDef.of("benefits", "enrollments", "Benefit enrollments", "ENR", "PENDING", "PENDING", "ENROLLED", "REJECTED", "CANCELLED").manage("HR_ADMIN", "HR_EXECUTIVE").selfCreate().ownerEditIn("PENDING")
                .transition("PENDING", "ENROLLED")
                .transition("PENDING", "REJECTED")
                .transition("PENDING", "CANCELLED", "OWNER")
                .transition("ENROLLED", "CANCELLED", "OWNER"));
        d.add(CollectionDef.of("payroll-ext", "advances", "Salary advances", "ADV", "REQUESTED", "REQUESTED", "APPROVED", "DISBURSED", "REJECTED", "RECOVERED").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").selfCreate().managerApproval().ownerEditIn("REQUESTED")
                .transition("REQUESTED", "APPROVED")
                .transition("REQUESTED", "REJECTED")
                .transition("APPROVED", "DISBURSED")
                .transition("DISBURSED", "RECOVERED"));
        d.add(CollectionDef.of("payroll-ext", "bonuses", "Bonus & incentives", "BON", "DRAFT", "DRAFT", "APPROVED", "PAID").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").ownerReadOnly()
                .transition("DRAFT", "APPROVED")
                .transition("APPROVED", "PAID"));
        d.add(CollectionDef.of("payroll-ext", "arrears", "Arrears", "ARR", "PENDING", "PENDING", "PROCESSED").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").ownerReadOnly()
                .transition("PENDING", "PROCESSED"));
        d.add(CollectionDef.of("payroll-ext", "form16", "Form 16 records", "F16", "ISSUED", "ISSUED", "REVOKED").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").ownerReadOnly()
                .transition("ISSUED", "REVOKED"));
        d.add(CollectionDef.of("payroll-ext", "letters", "Salary revision & bonus letters", "LTR", "ISSUED", "ISSUED").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").ownerReadOnly());
        d.add(CollectionDef.of("payroll-ext", "repayment-schedules", "Loan repayment schedules", "RPS", "DUE", "DUE", "PAID", "WAIVED").manage("PAYROLL_ADMIN", "FINANCE_ADMIN").ownerReadOnly()
                .transition("DUE", "PAID")
                .transition("DUE", "WAIVED"));
        return d;
    }
}
