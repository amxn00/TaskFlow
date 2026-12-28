# Google Calendar integration

TaskFlow exports unfinished, dated tasks as a standard iCalendar (.ics) file. This is deliberately implemented without requesting Google account access or storing OAuth tokens.

## Import into Google Calendar
1. In TaskFlow, select **Export calendar**.
2. Open Google Calendar in a browser.
3. Open Settings → Import & export.
4. Select the downloaded `taskflow-calendar.ics` file and choose the destination calendar.
5. Import the file.

This is a one-time snapshot. Export and import again after making changes. A future two-way sync would require a Google Cloud OAuth client, consent screen, Calendar API enablement, and a secure backend token/session store. Do not put a Google client secret in frontend code.