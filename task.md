You are working on the company dashboard only, specifically:
company/dashboard

I need you to implement the following carefully and make sure everything is fully connected to the database, not just mocked in the UI.

==================================================
1) OVERVIEW → RECENT SEARCHES + TOP CARDS
==================================================

When a company user goes to the Leak Search tab and performs any search, that search must be:

- logged immediately
- saved in the database
- tied to the correct company user / company
- shown in the “Recent Searches” section inside the Overview tab
- persisted after refresh / logout / re-login
- ordered with the newest first

Also make sure the 4 summary cards at the top of the Overview page are updated correctly based on real database data, including newly created searches and leak-related activity.

Important:
- Do not keep this only in local state
- It must be fetched from DB on Overview load
- It must stay consistent across sessions

==================================================
2) OVERVIEW → RECENT NOTIFICATIONS
==================================================

I also want the “Recent Notifications” section in the Overview tab to store and display any newly detected leak notifications.

These notifications should be saved and displayed in the dashboard exactly in the same spirit/content as the ones being sent to the Discord channel.

Requirements:
- whenever a new leak event is generated for the company, also create a dashboard notification record in DB
- show it in “Recent Notifications” in Overview
- newest first
- persist across refresh and re-login
- properly linked to the company
- make sure the notification content is meaningful and matches the leak event details

==================================================
3) LEAK SEARCH → ADD NEW “REPORT” COLUMN
==================================================

Inside the Leak Search tab, when a company searches an assigned domain and sees the search results table, the current columns are:

- domain
- data type
- severity
- details

Add a 5th column:
- report

In each row, the “report” column should contain a button labeled:
- Report

When the user clicks “Report”, open an overlay / modal containing a table for that specific leak record.

==================================================
4) REPORT OVERLAY / MODAL STRUCTURE
==================================================

Inside the opened report modal, display a table with these columns:

- time
- severity
- status
- verdict

Now apply the following business rules:

A) TIME
- auto-fill using the current time from the user’s laptop / current client-side time at the moment the report entry is created
- save this value to DB
- display it in a clear readable format

B) SEVERITY
- initialize it from the leak search result’s existing severity
- it must be editable/changeable by the user
- updated value must persist in DB

C) STATUS
- default value should be:
  - awaiting actions
- allowed values:
  - awaiting actions
  - active
  - in progress
  - closed
- user must be able to change it
- updated value must persist in DB

D) VERDICT
- default value should be:
  - awaiting actions
- allowed values:
  - awaiting actions
  - true positive
  - false positive
- user must be able to change it
- updated value must persist in DB

Important implementation notes:
- each leak result should have its own report record or report state in DB
- opening the modal should show the saved data if it already exists
- if no report exists yet, create one cleanly
- do not lose report values after refresh
- keep the modal professional and clean
- use proper loading / empty / save states

==================================================
5) OVERVIEW → TWO BAR CHARTS UNDER THE 4 CARDS
==================================================

In the Overview page, under the 4 summary cards, add 2 bar charts:

1. False Positives by Date
2. True Positives by Date

Requirements:
- each chart should use real database data
- aggregate by date
- use verdict values from the report records
- only count records marked as:
  - false positive
  - true positive
- display them in a clean professional bar chart
- make sure chart data updates automatically after report verdict changes
- charts must not be mocked
- charts must remain responsive and visually stable

==================================================
6) DATABASE LINKING IS MANDATORY
==================================================

Everything above must be properly linked with the database.

That includes:
- recent searches
- recent notifications
- report modal data
- severity changes
- status changes
- verdict changes
- overview cards
- bar charts

Please verify:
- schema correctness
- relationships between company, domain, leak result, notifications, searches, and reports
- fetch / insert / update flows
- correct filtering so each company only sees its own data

If schema changes are needed, apply them safely and clearly.

==================================================
7) SIGN-UP ISSUE → INVESTIGATE AND FIX
==================================================

There is currently a problem with Sign Up.
Sign In is working fine.

I want you to investigate the full sign-up flow and fix it properly.

Check all of the following:
- frontend validation
- request payload
- API / edge function / backend handler
- auth provider integration
- database insert flow after auth creation
- company/user profile creation
- role assignment
- redirects after successful sign-up
- error handling
- any silent failures in console/network

Important:
- do not guess
- identify the root cause
- fix the real issue
- confirm the flow works end-to-end
- keep sign-in untouched since it is already working

==================================================
8) IMPLEMENTATION QUALITY RULES
==================================================

- Do not break existing sign-in flow
- Do not use fake/static/demo data
- Do not only change frontend visuals
- Make the feature production-minded
- Keep the UI clean and professional
- Ensure proper loading states, empty states, and error handling
- Ensure data persists after refresh
- Ensure all company data is isolated securely
- Keep the current design language unless a small UI improvement is needed for clarity
- If needed, add migrations / DB changes / types / services / hooks / API updates
- Make sure the solution is complete end-to-end

==================================================
9) BEFORE FINISHING
==================================================

Please verify all of the following manually in the app:

1. A new leak search appears in Overview → Recent Searches
2. Overview top cards update correctly
3. New leak notification appears in Overview → Recent Notifications
4. Leak Search results now include a “Report” column/button
5. Clicking “Report” opens the modal correctly
6. Report fields save and reload correctly
7. Changing verdict to true positive updates the true positive chart
8. Changing verdict to false positive updates the false positive chart
9. Data persists after refresh and re-login
10. Sign-up works end-to-end without breaking sign-in

Then provide me with:
- the root cause of the sign-up issue
- what DB changes you made
- what frontend/backend files you changed
- any assumptions or edge cases you handled