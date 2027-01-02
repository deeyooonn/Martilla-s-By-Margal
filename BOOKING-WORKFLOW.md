# Messenger booking workflow
Customers submit a request and copy its reference to the venue Facebook Page. Pending requests do not occupy courts. Staff verifies the Messenger conversation, then confirms in the protected admin area. Confirmation atomically books the court and declines overlapping pending requests. Cancellation frees the court. No downpayment or online checkout is required; customers pay at the venue.

Rates: ?250/hour before 2 PM, ?350/hour from 2 PM; one-hour sessions cost PHP 250/PHP 350 per court. Both courts cost twice the single-court rate. Stored custom schedules remain supported.

Staff use approved Google accounts; see STAFF-ACCESS.md. The Facebook Page link is in src/config/venue.ts. Obtain venue approval before publishing this project as an official booking service.
