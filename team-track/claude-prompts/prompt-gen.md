Read the following Markdown files in the exact order listed below:

1. `claude-prompts/mysql1.md`
2. `claude-prompts/mysql2.md`
3. `claude-prompts/mysql3.md`
4. `claude-prompts/mysql4.md`
5. `claude-prompts/mysql5.md`

These Markdown files contain the complete list of MySQL topics that must be documented.

---

# IMPORTANT EXECUTION RULES (VERY IMPORTANT)

## 1. Use ONLY ONE MAIN AGENT

Run only **one main Claude Code agent**.

Do NOT spawn multiple agents or parallel tasks.

Do NOT process multiple Markdown files simultaneously.

---

## 2. Generate ONE PDF AT A TIME

Generate documentation sequentially.

Execution order:

```text
mysql1.md
    ↓
Generate mysql1.pdf
    ↓
Wait until completed
    ↓

mysql2.md
    ↓
Generate mysql2.pdf
    ↓
Wait until completed
    ↓

mysql3.md
    ↓
Generate mysql3.pdf
    ↓

mysql4.md
    ↓
Generate mysql4.pdf
    ↓

mysql5.md
    ↓
Generate mysql5.pdf
```

Do NOT start the next PDF until the previous PDF has been completely generated.

---

## 3. Do NOT Add Extra Topics

The Markdown files are the **single source of truth**.

Only document the topics and sub-topics that exist in the corresponding Markdown file.

Do NOT add additional MySQL topics.

Do NOT remove any topics.

Do NOT change the order of topics.

---

## 4. Output Location

Generate all Markdown and PDF files under:

```text
Documents/All_FILES_After_06062026/All-md-files/MySQL
```

Example output:

```text
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql1.md
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql1.pdf

Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql2.md
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql2.pdf

Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql3.md
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql3.pdf

Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql4.md
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql4.pdf

Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql5.md
Documents/All_FILES_After_06062026/All-md-files/MySQL/mysql5.pdf
```

The generated Markdown filenames must exactly match the original Markdown filenames.

---

# COMMON SAMPLE DATABASE (IMPORTANT)

Throughout all five PDFs, use the **same sample database** and the **same sample tables** for consistency.

Create the sample schema only once in **mysql1.pdf**.

Do NOT recreate the schema in later PDFs unless necessary for understanding.

Create a database such as:

```sql
CompanyDB
```

Create representative tables such as:

* Employees
* Departments
* Customers
* Orders
* Products

Populate the tables with **15 realistic records** each.

Use meaningful data.

Example:

* Employee names
* Departments
* Product names
* Order dates
* Salaries
* Cities

All remaining examples in every PDF should reuse these tables.

---

# DOCUMENTATION FORMAT

For every topic and sub-topic mentioned in the Markdown file, explain using the following format.

## What is it?

Minimum:

4 lines

Maximum:

Approximately 30–40 lines when required.

Explain in beginner-friendly language.

---

## Why do we use it?

Minimum:

4 lines.

---

## When should we use it?

Explain practical scenarios.

---

## Important Notes

Mention best practices.

Mention interview tips if applicable.

---

# OPTIONS / PARAMETERS

If the topic contains:

* Options
* Parameters
* Clauses
* Keywords

Explain each one separately.

Example format:

```text
Option Name

Description

Purpose

When to use

Example
```

Do not simply list the options.

Explain every option.

---

# EXAMPLES (VERY IMPORTANT)

For every topic, provide **2 or 3 examples** whenever applicable.

Each example should include:

### Example

SQL query

### Output

Show the expected output/result in a table or formatted text.

### Explanation

Explain:

* What has been achieved (2 lines)
* Which SQL features/functions/clauses were used (2 lines)
* Why this approach was used

Use the common sample tables throughout all examples.

---

# OUTPUT REQUIREMENTS

For every SQL example:

Provide:

* SQL statement
* Expected output
* Explanation

Do not omit outputs.

---

# DESCRIPTION QUALITY

Since I am a beginner:

Keep explanations:

* Simple
* Easy to understand
* Interview friendly

Avoid unnecessary theory.

Focus on practical understanding.

---

# PAGE COUNT

There is **no page limit**.

If one PDF becomes:

* 100 pages
* 150 pages
* 200 pages

that is perfectly acceptable.

Quality is more important than size.

If the size is maximum or if it crosses 125 pages, try to split the remaining response in another new pdf as part-b/c/d etc.

---

# CODE FORMATTING

Use properly formatted SQL blocks.

Maintain indentation.

Highlight important keywords.

---

# TABLE OF CONTENTS

Generate a Table of Contents for each PDF.

---

# CHAPTER SUMMARY

At the end of every major chapter, include a short summary.

---

# BEST PRACTICES

Where applicable, include:

* Best Practices
* Common Mistakes
* Interview Tips

---

# IMPORTANT

Maintain the exact topic order from the source Markdown file.

Do not merge topics.

Do not split topics unnecessarily.

Do not skip any topic.

---

# FINAL GOAL

Generate five high-quality beginner-friendly MySQL learning PDFs that closely follow the provided Markdown files, use one consistent sample database with 15 records for all examples, provide practical SQL examples with outputs and explanations, and serve as both a learning resource and interview preparation guide.

